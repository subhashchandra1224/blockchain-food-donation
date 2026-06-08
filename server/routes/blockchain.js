const express = require('express');
const router  = express.Router();
const auth    = require('../middleware/auth');
const { readState, readSavedState, saveState } = require('../utils/blockchainState');

// @route   GET /api/blockchain/state
// @desc    Get live on-chain state (food items, balances, block number)
// @access  Private
router.get('/state', auth, async (req, res) => {
  try {
    const state = await readState();
    if (!state) {
      return res.status(503).json({ msg: 'Blockchain node not available or contracts not deployed.' });
    }
    res.json(state);
  } catch (err) {
    console.error('[BlockchainRoute] /state error:', err.message);
    res.status(500).json({ msg: 'Error reading blockchain state' });
  }
});

// @route   GET /api/blockchain/saved
// @desc    Get last saved state from disk (fast, no node call)
// @access  Private
router.get('/saved', auth, (req, res) => {
  const state = readSavedState();
  if (!state) {
    return res.status(404).json({ msg: 'No saved state found. Run save-state first.' });
  }
  res.json(state);
});

// @route   POST /api/blockchain/save
// @desc    Manually trigger a state save to disk
// @access  Private (Admin)
router.post('/save', auth, async (req, res) => {
  try {
    await saveState();
    const saved = readSavedState();
    res.json({ msg: 'Blockchain state saved successfully.', state: saved });
  } catch (err) {
    res.status(500).json({ msg: 'Error saving blockchain state' });
  }
});

module.exports = router;
