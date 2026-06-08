const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const notificationController = require('./NotificationController');

exports.register = async (req, res) => {
  try {
    const { name, email, password, role, walletAddress } = req.body;
    
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ msg: 'User already exists' });

    user = new User({ name, email, password, role, walletAddress });
    
    // Hash password
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);
    
    await user.save();

    const payload = { user: { id: user.id, role: user.role } };
    jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' }, (err, token) => {
      if (err) throw err;
      res.json({ token, user: { id: user.id, name: user.name, role: user.role, walletAddress: user.walletAddress } });
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: 'Invalid Credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ msg: 'Invalid Credentials' });

    const payload = { user: { id: user.id, role: user.role } };
    jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' }, (err, token) => {
      if (err) throw err;
      res.json({ token, user: { id: user.id, name: user.name, role: user.role, walletAddress: user.walletAddress } });
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

exports.updateWallet = async (req, res) => {
  try {
    const { walletAddress } = req.body;
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ msg: 'User not found' });

    user.walletAddress = walletAddress;
    await user.save();
    res.json(user);
  } catch (err) {
    res.status(500).send('Server Error');
  }
};

exports.getLeaderboard = async (req, res) => {
  try {
    const donors = await User.find({ role: 'donor' })
      .select('name impactCredits trustScore walletAddress')
      .sort({ impactCredits: -1 })
      .limit(10);
    res.json(donors);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

exports.getNGOs = async (req, res) => {
  try {
    const ngos = await User.find({ role: 'ngo' }).select('-password');
    res.json(ngos);
  } catch (err) {
    res.status(500).send('Server Error');
  }
};

exports.getAdminStats = async (req, res) => {
  try {
    const Food = require('../models/Listing');
    const donorCount = await User.countDocuments({ role: 'donor' });
    const ngoCount = await User.countDocuments({ role: 'ngo' });
    const totalUsers = donorCount + ngoCount;
    const totalDonations = await Food.countDocuments();
    const totalCollected = await Food.countDocuments({ status: 'collected' });
    const collectedFoods = await Food.find({ status: 'collected' }).select('quantity');
    const totalImpactKg = collectedFoods.reduce((acc, curr) => {
      const num = parseFloat(curr.quantity);
      return acc + (isNaN(num) ? 0 : num);
    }, 0);
    res.json({ totalUsers, totalDonations, totalCollected, totalImpactKg });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

exports.verifyNGO = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ msg: 'Access denied. Admins only.' });
    }
    const user = await User.findById(req.params.id);
    if (!user || user.role !== 'ngo') return res.status(404).json({ msg: 'NGO not found' });

    user.isVerified = true;
    await user.save();
    await notificationController.createInternalNotification(user._id, 'Account Verified!', 'Congratulations! Your NGO account has been verified by the Admin. You can now claim food donations.', 'success');
    res.json({ msg: 'NGO verified successfully', user });
  } catch (err) {
    res.status(500).send('Server Error');
  }
};
