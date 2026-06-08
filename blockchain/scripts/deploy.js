const hre = require("hardhat");

async function main() {
  // 1. Deploy ImpactToken
  const impactToken = await hre.ethers.deployContract("ImpactToken");
  await impactToken.waitForDeployment();
  console.log(`ImpactToken deployed to: ${impactToken.target}`);

  // 2. Deploy FoodDonation with Token Address
  const foodDonation = await hre.ethers.deployContract("FoodDonation", [impactToken.target]);
  await foodDonation.waitForDeployment();
  console.log(`FoodDonation deployed to: ${foodDonation.target}`);

  // 3. Link them: Tell ImpactToken that FoodDonation is the authorized minter
  await impactToken.setDonationContract(foodDonation.target);
  console.log("Linked FoodDonation to ImpactToken successfully.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
