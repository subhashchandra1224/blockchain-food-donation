/**
 * deploy-once.js
 * Deploys contracts and saves addresses to chain-data/deployed-addresses.json
 * If addresses file already exists, skips deployment (contracts already on chain)
 */

const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

const ADDRESSES_FILE = path.join(__dirname, "../chain-data/deployed-addresses.json");

async function main() {
  // Check if already deployed
  if (fs.existsSync(ADDRESSES_FILE)) {
    const saved = JSON.parse(fs.readFileSync(ADDRESSES_FILE, "utf8"));
    console.log("✅ Contracts already deployed (found saved addresses):");
    console.log(`   ImpactToken:   ${saved.impactToken}`);
    console.log(`   FoodDonation:  ${saved.foodDonation}`);
    console.log("\n   No redeployment needed. Blockchain state is preserved.");
    return;
  }

  console.log("🚀 Deploying contracts for the first time...\n");

  // 1. Deploy ImpactToken
  const impactToken = await hre.ethers.deployContract("ImpactToken");
  await impactToken.waitForDeployment();
  console.log(`✅ ImpactToken deployed to:  ${impactToken.target}`);

  // 2. Deploy FoodDonation
  const foodDonation = await hre.ethers.deployContract("FoodDonation", [impactToken.target]);
  await foodDonation.waitForDeployment();
  console.log(`✅ FoodDonation deployed to: ${foodDonation.target}`);

  // 3. Link contracts
  await impactToken.setDonationContract(foodDonation.target);
  console.log("✅ Linked FoodDonation to ImpactToken.\n");

  // 4. Save addresses to file
  const addresses = {
    impactToken: impactToken.target,
    foodDonation: foodDonation.target,
    deployedAt: new Date().toISOString(),
    network: hre.network.name
  };

  fs.mkdirSync(path.dirname(ADDRESSES_FILE), { recursive: true });
  fs.writeFileSync(ADDRESSES_FILE, JSON.stringify(addresses, null, 2));
  console.log(`💾 Contract addresses saved to: chain-data/deployed-addresses.json`);
  console.log("\n📋 Update these in client/src/utils/blockchain.js if different:");
  console.log(`   FOOD_DONATION_ADDRESS = "${foodDonation.target}"`);
  console.log(`   IMPACT_TOKEN_ADDRESS  = "${impactToken.target}"`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
