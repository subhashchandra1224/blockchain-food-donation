/**
 * blockchainState.js
 * Auto-saves blockchain state to disk after every transaction.
 * Also provides a readState() function to query live on-chain data.
 */

const { ethers } = require('ethers');
const fs   = require('fs');
const path = require('path');

// ── Paths ────────────────────────────────────────────────────────────────────
const CHAIN_DATA_DIR   = path.join(__dirname, '../../blockchain/chain-data');
const STATE_FILE       = path.join(CHAIN_DATA_DIR, 'blockchain-state.json');
const ADDRESSES_FILE   = path.join(CHAIN_DATA_DIR, 'deployed-addresses.json');

// ── Contract setup ────────────────────────────────────────────────────────────
const provider = new ethers.JsonRpcProvider(process.env.BLOCKCHAIN_NODE_URL || 'http://127.0.0.1:8545');

let foodDonationContract = null;
let impactTokenContract  = null;
let contractAddresses    = null;

function loadContracts() {
  try {
    if (!fs.existsSync(ADDRESSES_FILE)) {
      console.warn('[BlockchainState] No deployed-addresses.json found. Skipping contract load.');
      return false;
    }

    contractAddresses = JSON.parse(fs.readFileSync(ADDRESSES_FILE, 'utf8'));

    const FoodDonationABI = require('../../blockchain/artifacts/contracts/FoodDonation.sol/FoodDonation.json');
    const ImpactTokenABI  = require('../../blockchain/artifacts/contracts/ImpactToken.sol/ImpactToken.json');

    const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

    foodDonationContract = new ethers.Contract(
      contractAddresses.foodDonation,
      FoodDonationABI.abi,
      wallet
    );

    impactTokenContract = new ethers.Contract(
      contractAddresses.impactToken,
      ImpactTokenABI.abi,
      wallet
    );

    console.log('[BlockchainState] ✅ Contracts loaded successfully.');
    return true;
  } catch (err) {
    console.error('[BlockchainState] Failed to load contracts:', err.message);
    return false;
  }
}

// ── Read all on-chain state ───────────────────────────────────────────────────
async function readState() {
  if (!foodDonationContract || !impactTokenContract) {
    if (!loadContracts()) return null;
  }

  try {
    const blockNumber  = await provider.getBlockNumber();
    const foodCount    = Number(await foodDonationContract.foodCount());
    const totalSupply  = ethers.formatEther(await impactTokenContract.totalSupply());

    // Read all food items
    const foods = [];
    for (let i = 1; i <= foodCount; i++) {
      const f = await foodDonationContract.getFood(i);
      foods.push({
        id:        Number(f.id),
        name:      f.name,
        quantity:  f.quantity,
        donor:     f.donor,
        ngo:       f.ngo,
        requested: f.requested,
        completed: f.completed,
        timestamp: Number(f.timestamp),
        status:    f.completed ? 'collected' : f.requested ? 'requested' : 'available'
      });
    }

    // Read wallet balances for known addresses
    const wallets = [];
    const knownAddresses = [
      '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266', // Account #0 (deployer)
      '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', // Account #1 (donor)
      '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC', // Account #2 (NGO)
    ];

    for (const addr of knownAddresses) {
      try {
        const ethBal  = await provider.getBalance(addr);
        const impBal  = await impactTokenContract.balanceOf(addr);
        const credits = await foodDonationContract.getImpactCredits(addr);
        wallets.push({
          address:       addr,
          ethBalance:    parseFloat(ethers.formatEther(ethBal)).toFixed(4),
          impBalance:    ethers.formatEther(impBal),
          impactCredits: Number(credits)
        });
      } catch (e) { /* skip */ }
    }

    return {
      blockNumber,
      foodCount,
      totalImpSupply: totalSupply,
      contracts: contractAddresses,
      foods,
      wallets,
      savedAt: new Date().toISOString()
    };
  } catch (err) {
    console.error('[BlockchainState] readState error:', err.message);
    return null;
  }
}

// ── Save state to disk ────────────────────────────────────────────────────────
async function saveState() {
  try {
    const state = await readState();
    if (!state) return;

    fs.mkdirSync(CHAIN_DATA_DIR, { recursive: true });
    fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2));
    console.log(`[BlockchainState] 💾 State saved — Block #${state.blockNumber}, Foods: ${state.foodCount}, IMP: ${state.totalImpSupply}`);
  } catch (err) {
    console.error('[BlockchainState] saveState error:', err.message);
  }
}

// ── Auto-save after every new block ──────────────────────────────────────────
function startAutoSave() {
  if (!loadContracts()) {
    console.warn('[BlockchainState] Auto-save disabled (contracts not loaded).');
    return;
  }

  provider.on('block', async (blockNumber) => {
    console.log(`[BlockchainState] New block #${blockNumber} — saving state...`);
    await saveState();
  });

  console.log('[BlockchainState] ✅ Auto-save enabled — state saved on every new block.');
}

// ── Read last saved state from disk ──────────────────────────────────────────
function readSavedState() {
  try {
    if (!fs.existsSync(STATE_FILE)) return null;
    return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
  } catch (err) {
    return null;
  }
}

module.exports = { startAutoSave, saveState, readState, readSavedState };
