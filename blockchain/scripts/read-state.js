/**
 * read-state.js
 * Reads and displays all current blockchain data from the running node.
 * Shows all food items, wallet balances, token supply, and transaction count.
 *
 * Run anytime:
 *   npx hardhat run scripts/read-state.js --network localhost
 */

const hre  = require("hardhat");
const fs   = require("fs");
const path = require("path");

const ADDRESSES_FILE = path.join(__dirname, "../chain-data/deployed-addresses.json");

async function main() {
  if (!fs.existsSync(ADDRESSES_FILE)) {
    console.error("❌ No deployed-addresses.json found. Deploy contracts first.");
    process.exit(1);
  }

  const addresses    = JSON.parse(fs.readFileSync(ADDRESSES_FILE, "utf8"));
  const provider     = hre.ethers.provider;
  const foodDonation = await hre.ethers.getContractAt("FoodDonation", addresses.foodDonation);
  const impactToken  = await hre.ethers.getContractAt("ImpactToken",  addresses.impactToken);

  const blockNumber  = await provider.getBlockNumber();
  const foodCount    = Number(await foodDonation.foodCount());
  const totalSupply  = hre.ethers.formatEther(await impactToken.totalSupply());

  console.log("═══════════════════════════════════════════════════");
  console.log("       FOOD-CHAIN BLOCKCHAIN STATE VIEWER          ");
  console.log("═══════════════════════════════════════════════════");
  console.log(`  Network       : localhost:8545`);
  console.log(`  Block Number  : ${blockNumber}`);
  console.log(`  FoodDonation  : ${addresses.foodDonation}`);
  console.log(`  ImpactToken   : ${addresses.impactToken}`);
  console.log(`  Total IMP     : ${totalSupply} IMP`);
  console.log(`  Total Foods   : ${foodCount}`);
  console.log("═══════════════════════════════════════════════════\n");

  // ── All Food Items ───────────────────────────────────────────────────────
  if (foodCount === 0) {
    console.log("🍱 No food items on chain yet.\n");
  } else {
    console.log("🍱 FOOD ITEMS ON BLOCKCHAIN:");
    console.log("─────────────────────────────────────────────────");
    for (let i = 1; i <= foodCount; i++) {
      const f = await foodDonation.getFood(i);
      const status = f.completed
        ? "✅ COLLECTED"
        : f.requested
        ? "🟡 REQUESTED"
        : "🟢 AVAILABLE";

      const date = new Date(Number(f.timestamp) * 1000).toLocaleString();

      console.log(`\n  [Food #${f.id}]`);
      console.log(`  Name      : ${f.name}`);
      console.log(`  Quantity  : ${f.quantity}`);
      console.log(`  Status    : ${status}`);
      console.log(`  Donor     : ${f.donor}`);
      console.log(`  NGO       : ${f.ngo === "0x0000000000000000000000000000000000000000" ? "(not claimed)" : f.ngo}`);
      console.log(`  Listed At : ${date}`);
    }
    console.log("\n─────────────────────────────────────────────────");
  }

  // ── Wallet Balances ──────────────────────────────────────────────────────
  console.log("\n💰 WALLET BALANCES (accounts with activity):");
  console.log("─────────────────────────────────────────────────");

  const signers = await hre.ethers.getSigners();
  let anyActivity = false;

  for (const signer of signers) {
    const addr    = await signer.getAddress();
    const ethBal  = await provider.getBalance(addr);
    const impBal  = await impactToken.balanceOf(addr);
    const credits = await foodDonation.getImpactCredits(addr);
    const txCount = await provider.getTransactionCount(addr);

    // Only show wallets that have done something
    if (txCount > 0 || Number(impBal) > 0 || Number(credits) > 0) {
      anyActivity = true;
      console.log(`\n  Wallet  : ${addr}`);
      console.log(`  ETH Bal : ${parseFloat(hre.ethers.formatEther(ethBal)).toFixed(4)} ETH`);
      console.log(`  IMP Bal : ${hre.ethers.formatEther(impBal)} IMP`);
      console.log(`  Credits : ${Number(credits)}`);
      console.log(`  Tx Count: ${txCount}`);
    }
  }

  if (!anyActivity) {
    console.log("  (No wallet activity yet)");
  }

  // ── Transaction History ──────────────────────────────────────────────────
  console.log("\n\n📜 TRANSACTION HISTORY (all blocks):");
  console.log("─────────────────────────────────────────────────");

  let totalTx = 0;
  for (let b = 1; b <= blockNumber; b++) {
    const block = await provider.getBlock(b);
    if (block && block.transactions && block.transactions.length > 0) {
      for (const txHash of block.transactions) {
        totalTx++;
        const tx = await provider.getTransaction(txHash);
        console.log(`\n  Tx #${totalTx}`);
        console.log(`  Hash    : ${txHash}`);
        console.log(`  Block   : ${b}`);
        console.log(`  From    : ${tx ? tx.from : 'N/A'}`);
        console.log(`  To      : ${tx ? tx.to : 'N/A'}`);
        console.log(`  Status  : ✅ Confirmed`);
      }
    }
  }

  if (totalTx === 0) {
    console.log("  (No transactions yet)");
  }

  console.log("\n═══════════════════════════════════════════════════");
  console.log(`  Total Transactions: ${totalTx}`);
  console.log("═══════════════════════════════════════════════════\n");
}

main().catch(err => {
  console.error(err);
  process.exitCode = 1;
});
