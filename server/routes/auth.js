const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const auth = require('../middleware/auth');

// @route   POST api/auth/register
// @desc    Register user
// @access  Public
router.post('/register', authController.register);

// @route   POST api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', authController.login);

// @route   PUT api/auth/wallet
// @desc    Update wallet address
// @access  Private
router.put('/wallet', auth, authController.updateWallet);

// @route   GET api/auth/leaderboard
// @desc    Get top donors
// @access  Public
router.get('/leaderboard', authController.getLeaderboard);
// @route   GET api/auth/stats
// @desc    Get platform stats
// @access  Public
router.get('/stats', authController.getAdminStats);

// @route   GET api/auth/ngos
// @desc    Get all NGOs
// @access  Private (Admin)
router.get('/ngos', auth, authController.getNGOs);

// @route   PUT api/auth/verify-ngo/:id
// @desc    Verify an NGO
// @access  Private (Admin)
router.put('/verify-ngo/:id', auth, authController.verifyNGO);

module.exports = router;
