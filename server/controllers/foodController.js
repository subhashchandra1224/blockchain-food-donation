const Listing = require('../models/Listing');
const User = require('../models/User');
const { ethers } = require('ethers');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const emailService = require('../utils/emailService');
const aiEngine = require('../utils/aiEngine');
const notificationController = require('./NotificationController');

// Blockchain Config
const provider = new ethers.JsonRpcProvider(process.env.BLOCKCHAIN_NODE_URL);
const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
let contract;
try {
  const FoodDonationJSON = require('../../blockchain/artifacts/contracts/FoodDonation.sol/FoodDonation.json');
  contract = new ethers.Contract(process.env.CONTRACT_ADDRESS, FoodDonationJSON.abi, wallet);
} catch (err) {
  console.error("CRITICAL: Blockchain Contract initialization failed:", err.message);
}

// ─────────────────────────────────────────────────────────────────────────────
exports.createListing = async (req, res) => {
  try {
    const { name, description, quantity, expiryDate, foodType,
            hoursSinceCooked, isEmergency, location, transactionHash } = req.body;

    const expiry = new Date(expiryDate);
    if (isNaN(expiry.getTime()) || expiry <= new Date()) {
      return res.status(400).json({ msg: 'Expiry date and time must be in the future' });
    }

    let imageUrl = null;
    if (req.file) {
      imageUrl = req.file.path.startsWith('http')
        ? req.file.path
        : `${req.protocol}://${req.get('host')}/${req.file.path.replace(/\\/g, '/')}`;
    }

    const aiResult = aiEngine.predictExpiry(foodType || 'default', Number(hoursSinceCooked || 0));

    let onChainId = 0;
    try {
      if (contract) {
        const currentFoodCount = await contract.foodCount();
        onChainId = Number(currentFoodCount);
      } else {
        onChainId = Date.now();
      }
    } catch (bcErr) {
      console.error("BLOCKCHAIN ERROR in createListing:", bcErr.message);
      onChainId = Date.now();
    }

    const listing = new Listing({
      onChainId,
      name,
      description,
      quantity,
      location: location || 'Local Partner Restaurant',
      transactionHash: transactionHash || '',
      expiryDate,
      imageUrl,
      isEmergency: isEmergency === 'true' || isEmergency === true,
      aiPrediction: aiResult,
      donor: req.user.id,
      donorWallet: (await User.findById(req.user.id))?.walletAddress || '0x0000000000000000000000000000000000000000'
    });

    await listing.save();
    res.json(listing);
  } catch (err) {
    console.error("CREATE LISTING FATAL ERROR:", err);
    res.status(500).json({ msg: 'Server Error', error: err.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
exports.getAllListings = async (req, res) => {
  try {
    const listings = await Listing.find({})
      .populate('donor', 'name')
      .populate('ngo', 'name')
      .sort({ createdAt: -1 })
      .limit(20);
    res.json(listings);
  } catch (err) {
    console.error("GET ALL LISTINGS ERROR:", err);
    res.status(500).send('Server Error');
  }
};

// ─────────────────────────────────────────────────────────────────────────────
exports.getListings = async (req, res) => {
  try {
    const listings = await Listing.find({ status: 'available' }).populate('donor', 'name');
    res.json(listings);
  } catch (err) {
    console.error("GET LISTINGS FATAL ERROR:", err);
    res.status(500).send('Server Error');
  }
};

// ─────────────────────────────────────────────────────────────────────────────
exports.getMyClaims = async (req, res) => {
  try {
    if (!req.user || !req.user.id) return res.status(401).json({ msg: 'Not authorized' });
    const claims = await Listing.find({ ngo: req.user.id }).populate('donor', 'name');
    res.json(claims);
  } catch (err) {
    console.error("GET MY CLAIMS ERROR:", err);
    res.status(500).json({ msg: 'Server Error fetching claims' });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
exports.getMyListings = async (req, res) => {
  try {
    const listings = await Listing.find({ donor: req.user.id }).sort({ createdAt: -1 });
    res.json(listings);
  } catch (err) {
    res.status(500).send('Server Error');
  }
};

// ─────────────────────────────────────────────────────────────────────────────
exports.requestListing = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ msg: 'Listing not found' });
    if (listing.status !== 'available') return res.status(400).json({ msg: 'Not available' });

    const pin = Math.floor(100000 + Math.random() * 900000).toString();
    const pinHash = await bcrypt.hash(pin, 10);

    listing.status = 'requested';
    listing.ngo = req.user.id;

    try {
      const user = await User.findById(req.user.id);
      if (user) listing.ngoWallet = user.walletAddress || '0x';
    } catch (userErr) {
      console.error("User lookup failed:", userErr);
    }

    listing.pinHash = pinHash;
    listing.plainPin = pin;
    await listing.save();

    try {
      const donor = await User.findById(listing.donor);
      const ngo = await User.findById(req.user.id);
      if (donor && ngo) {
        await emailService.sendClaimNotification(donor.email, donor.name, listing.name, ngo.name);
        await notificationController.createInternalNotification(
          listing.donor,
          'New Food Request',
          `${ngo.name} has requested your ${listing.name}.`,
          'info'
        );
      }
    } catch (emailErr) {
      console.error("Email notification failed:", emailErr);
    }

    res.json({ listing, pin, msg: 'PIN Generated.' });
  } catch (err) {
    console.error("REQUEST LISTING ERROR:", err);
    res.status(500).json({ msg: 'Server Error during claim sync', error: err.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// CHECK PIN — validates PIN without changing any status (called BEFORE blockchain tx)
exports.checkPin = async (req, res) => {
  try {
    const { pin } = req.body;
    const listing = await Listing.findById(req.params.id);

    if (!listing) return res.status(404).json({ msg: 'Listing not found' });
    if (listing.status !== 'requested') {
      return res.status(400).json({ msg: 'Food is not in requested state' });
    }
    if (!listing.pinHash) {
      return res.status(400).json({ msg: 'No PIN set for this listing' });
    }

    const isMatch = await bcrypt.compare(pin, listing.pinHash);
    // Only return valid/invalid — do NOT touch status or any DB field
    return res.json({ valid: isMatch });
  } catch (err) {
    console.error("CHECK PIN ERROR:", err);
    res.status(500).json({ msg: 'Server Error during PIN check' });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// VERIFY PICKUP — called AFTER blockchain confirmPickup tx succeeds
exports.verifyPickup = async (req, res) => {
  try {
    const { pin, transactionHash } = req.body;
    const listing = await Listing.findById(req.params.id);

    if (!listing || listing.status !== 'requested') {
      return res.status(400).json({ msg: 'Invalid request' });
    }

    const isMatch = await bcrypt.compare(pin, listing.pinHash);
    if (!isMatch) return res.status(400).json({ msg: 'Invalid PIN' });

    listing.status = 'collected';
    if (transactionHash) listing.transactionHash = transactionHash;
    await listing.save();

    const donor = await User.findById(listing.donor);
    donor.impactCredits += 10;
    donor.trustScore = aiEngine.calculateNewTrustScore(donor.trustScore, 'SUCCESSFUL_PICKUP');
    await donor.save();

    try {
      const ngo = await User.findById(listing.ngo);
      if (ngo) {
        await emailService.sendPickupConfirmation(ngo.email, ngo.name, listing.name, donor.name);
        await notificationController.createInternalNotification(
          listing.ngo,
          'Pickup Confirmed!',
          `Your pickup of ${listing.name} from ${donor.name} has been verified.`,
          'success'
        );
      }
    } catch (emailErr) {
      console.error("Email notification failed:", emailErr);
    }

    res.json({ msg: 'Pickup Verified & Recorded on Blockchain', user: donor });
  } catch (err) {
    console.error("VERIFY PICKUP ERROR:", err);
    res.status(500).json({ msg: 'Server Error during verification', error: err.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
exports.submitReview = async (req, res) => {
  try {
    const { rating, review } = req.body;
    const listing = await Listing.findById(req.params.id);

    if (!listing || listing.status !== 'collected') {
      return res.status(400).json({ msg: 'Cannot review an item that has not been collected' });
    }
    if (listing.rating) {
      return res.status(400).json({ msg: 'Already reviewed' });
    }

    listing.rating = rating;
    listing.review = review;
    await listing.save();

    const donor = await User.findById(listing.donor);
    const currentReviews = donor.totalReviews || 0;
    const currentRating = donor.averageRating || 0;
    donor.totalReviews = currentReviews + 1;
    donor.averageRating = ((currentRating * currentReviews) + rating) / donor.totalReviews;

    if (rating >= 4) donor.trustScore = aiEngine.calculateNewTrustScore(donor.trustScore, 'POSITIVE_REVIEW');
    if (rating <= 2) donor.trustScore = aiEngine.calculateNewTrustScore(donor.trustScore, 'NEGATIVE_REVIEW');

    await donor.save();
    res.json({ msg: 'Review submitted successfully', averageRating: donor.averageRating });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// ─────────────────────────────────────────────────────────────────────────────
exports.deleteListing = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ msg: 'Access denied. Admins only.' });
    }
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ msg: 'Listing not found' });

    await Listing.findByIdAndDelete(req.params.id);
    res.json({ msg: 'Listing deleted successfully' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};
