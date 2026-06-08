/**
 * save-state.js
 * Reads all current blockchain state from the running Hardhat node
 * and saves it to chain-data/blockchain-state.json
 *
 * Run anytime to snapshot current state:
 *   npx hardhat run scripts/save-state.js --network localhost
 */

const hre = require("hardhat");
const fs  = require("fs");
const path = require("path");

const STATE_FILE     = path.join(__dirname, "../chain-data/blockchain-state.json");
const ADDRESSES_FILE = path.join(__dirname, "../chain-data/deployed-addresses.json");

async function main() {
  if (!fs.existsSync(ADDRESSES_FILE)) {
    console.error("❌ No deployed-addresses.json found. Deploy contracts first.");
    process.exit(1);
  }

  const addresses = JSON.parse(fs.readFileSync(ADDRESSES_FILE, "utf8"));
  const provider  = hre.ethers.provider;

  console.log("📸 Snapshotting blockchain state...\n");

  // ── Get contract instances ───────────────────────────────────────────────
  const foodDonation = await hre.ethers.getContractAt("FoodDonation", addresses.foodDonation);
  const impactToken  = await hre.ethers.getContractAt("ImpactToken",  addresses.impactToken);

  // ── Read all food items ──────────────────────────────────────────────────
  const foodCount = Number(await foodDonation.foodCount());
  const foods = [];
  for (let i = 1; i <= foodCount; i++) {
    const f = await foodDonation.getFood(i);
    foods.push({
      id:        Number(f.id),
      name:      f.name,
      quantity:  f.quantity,
      donor:     f.donor,
      ngo:       f.ngo,
      requested: f.requested,
      completed: f.completed,
      timestamp: Number(f.timestamp)
    });
  }

  // ── Read all wallet balances (accounts 0-19) ─────────────────────────────
  const signers = await hre.ethers.getSigners();
  const wallets = [];
  for (const signer of signers) {
    const addr    = await signer.getAddress();
    const ethBal  = await provider.getBalance(addr);
    const impBal  = await impactToken.balanceOf(addr);
    const credits = await foodDonation.getImpactCredits(addr);
    wallets.push({
      address:       addr,
      ethBalance:    hre.ethers.formatEther(ethBal),
      impBalance:    hre.ethers.formatEther(impBal),
      impactCredits: Number(credits)
    });
  }

  // ── Read block info ──────────────────────────────────────────────────────
  const blockNumber = await provider.getBlockNumber();
  const block       = await provider.getBlock(blockNumber);

  // ── Build state object ───────────────────────────────────────────────────
  const state = {
    savedAt:      new Date().toISOString(),
    blockNumber,
    lastBlockHash: block.hash,
    contracts: {
      foodDonation: addresses.foodDonation,
      impactToken:  addresses.impactToken
    },
    foodCount,
    foods,
    wallets,
    tokenTotalSupply: hre.ethers.formatEther(await impactToken.totalSupply())
  };

  fs.mkdirSync(path.dirname(STATE_FILE), { recursive: true });
  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2));

  // ── Print summary ────────────────────────────────────────────────────────
  console.log(`✅ Blockchain state saved to: chain-data/blockchain-state.json`);
  console.log(`\n📊 Summary:`);
  console.log(`   Block Number    : ${blockNumber}`);
  console.log(`   Total Foods     : ${foodCount}`);
  console.log(`   Total IMP Supply: ${state.tokenTotalSupply} IMP`);
  console.log(`\n🍱 Food Items on Chain:`);
  if (foods.length === 0) {
    console.log("   (none yet)");
  } else {
    foods.forEach(f => {
      const status = f.completed ? "COLLECTED" : f.requested ? "REQUESTED" : "AVAILABLE";
      console.log(`   [${f.id}] ${f.name} (${f.quantity}) — ${status}`);
      console.log(`       Donor: ${f.donor}`);
      if (f.ngo !== "0x0000000000000000000000000000000000000000") {
        console.log(`       NGO:   ${f.ngo}`);
      }
    });
  }

  console.log(`\n💰 Wallet Balances:`);
  wallets.filter(w => w.impBalance !== "0.0" || w.impactCredits > 0).forEach(w => {
    console.log(`   ${w.address}`);
    console.log(`     ETH: ${parseFloat(w.ethBalance).toFixed(4)}  |  IMP: ${w.impBalance}  |  Credits: ${w.impactCredits}`);
  });
}

main().catch(err => {
  console.error(err);
  process.exitCode = 1;
});
