const mongoose = require('mongoose'); 
require('dotenv').config(); 
mongoose.connect(process.env.MONGODB_URI).then(async () => { 
  try { 
    const User = require('../models/User'); 
    const Food = require('../models/Listing'); 
    const totalUsers = await User.countDocuments({ role: { $in: ['donor', 'ngo'] } }); 
    const totalDonations = await Food.countDocuments(); 
    const totalCollected = await Food.countDocuments({ status: 'collected' }); 
    const collectedFoods = await Food.find({ status: 'collected' }).select('quantity'); 
    const totalImpactKg = collectedFoods.reduce((acc, curr) => { 
      const num = parseFloat(curr.quantity); 
      return acc + (isNaN(num) ? 0 : num); 
    }, 0); 
    console.log({ totalUsers, totalDonations, totalCollected, totalImpactKg }); 
  } catch (err) { 
    console.error('CAUGHT ERROR:', err); 
  } 
  process.exit(0); 
});
