const express = require('express');
const router = express.Router();
const foodController = require('../controllers/foodController');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');

// @route   POST api/food
// @desc    Create a food listing
// @access  Private (Donor)
router.post('/', auth, (req, res, next) => {
  upload.single('image')(req, res, (err) => {
    if (err) {
      console.error("MULTER ERROR:", err);
      return res.status(500).json({ msg: "Image upload failed", error: err.message });
    }
    next();
  });
}, foodController.createListing);

// @route   GET api/food/all
// @desc    Get all food listings (Admin)
// @access  Private (Admin)
router.get('/all', auth, foodController.getAllListings);

// @route   GET api/food
router.get('/', foodController.getListings);

// @route   GET api/food/my-listings
// @desc    Get all food listings created by the donor
// @access  Private (Donor)
router.get('/my-listings', auth, foodController.getMyListings);

// @route   GET api/food/my-claims
// @desc    Get all food sightings claimed by the NGO
// @access  Private (NGO)
router.get('/my-claims', auth, foodController.getMyClaims);

// @route   PUT api/food/request/:id
// @desc    Request/Claim a food listing
// @access  Private (NGO)
router.put('/request/:id', auth, foodController.requestListing);

// @route   PUT api/food/verify/:id
// @desc    Verify food pickup with PIN
// @access  Private (Donor)
router.put('/verify/:id', auth, foodController.verifyPickup);

// @route   PUT api/food/check-pin/:id
// @desc    Check PIN validity WITHOUT updating status (pre-blockchain check)
// @access  Private (Donor)
router.put('/check-pin/:id', auth, foodController.checkPin);

// @route   POST api/food/review/:id
// @desc    Submit a review for a picked up listing
// @access  Private (NGO)
router.post('/review/:id', auth, foodController.submitReview);

// @route   DELETE api/food/:id
// @desc    Delete a food listing
// @access  Private (Admin)
router.delete('/:id', auth, foodController.deleteListing);

module.exports = router;
