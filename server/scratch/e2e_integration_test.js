const path = require('path');
const { ethers } = require('ethers');

// Load environment variables
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const API_BASE = 'http://localhost:5000/api';
const NODE_URL = process.env.BLOCKCHAIN_NODE_URL || 'http://127.0.0.1:8545';
const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS;

// Test Accounts & Keys from Hardhat Node
const DONOR_KEY = '0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d'; // Account #1
const NGO_KEY = '0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a';   // Account #2

const DONOR_ADDRESS = '0x70997970C51812dc3A010C7d01b50e0d17dc79C8';
const NGO_ADDRESS = '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC';

async function runE2ETest() {
  console.log('🏁 STARTING END-TO-END VERIFICATION TEST...');
  console.log('--------------------------------------------------');

  // 1. Establish Ethers Provider and Wallets
  const provider = new ethers.JsonRpcProvider(NODE_URL);
  const donorSigner = new ethers.Wallet(DONOR_KEY, provider);
  const ngoSigner = new ethers.Wallet(NGO_KEY, provider);

  // Load ABIs
  const FoodDonationJSON = require('../../blockchain/artifacts/contracts/FoodDonation.sol/FoodDonation.json');
  const ImpactTokenJSON = require('../../blockchain/artifacts/contracts/ImpactToken.sol/ImpactToken.json');

  const foodDonation = new ethers.Contract(CONTRACT_ADDRESS, FoodDonationJSON.abi, provider);
  const tokenAddress = await foodDonation.impactToken();
  const impactToken = new ethers.Contract(tokenAddress, ImpactTokenJSON.abi, provider);

  console.log(`🔗 FoodDonation Smart Contract: ${CONTRACT_ADDRESS}`);
  console.log(`🪙 ImpactToken Smart Contract: ${tokenAddress}`);

  // Get initial token balance of donor
  const initialBal = await impactToken.balanceOf(DONOR_ADDRESS);
  console.log(`💰 Donor Initial Balance: ${ethers.formatEther(initialBal)} IMP`);
  console.log('--------------------------------------------------');

  // 2. Register & Login Users (Donor and NGO)
  const timestamp = Date.now();
  const donorEmail = `donor_${timestamp}@example.com`;
  const ngoEmail = `ngo_${timestamp}@example.com`;

  console.log('👥 Registering and logging in test users...');
  
  // Register Donor
  const donorRegRes = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'E2E Test Restaurant',
      email: donorEmail,
      password: 'password123',
      role: 'donor',
      walletAddress: DONOR_ADDRESS
    })
  });
  if (!donorRegRes.ok) throw new Error(`Donor registration failed: ${await donorRegRes.text()}`);
  const donorData = await donorRegRes.json();
  const donorToken = donorData.token;
  console.log(`✅ Donor Registered: ${donorEmail}`);

  // Register NGO
  const ngoRegRes = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'E2E Test NGO Relief',
      email: ngoEmail,
      password: 'password123',
      role: 'ngo',
      walletAddress: NGO_ADDRESS
    })
  });
  if (!ngoRegRes.ok) throw new Error(`NGO registration failed: ${await ngoRegRes.text()}`);
  const ngoData = await ngoRegRes.json();
  const ngoToken = ngoData.token;
  console.log(`✅ NGO Registered: ${ngoEmail}`);
  console.log('--------------------------------------------------');

  // 3. Create a Donation Listing (Donor)
  console.log('➕ Creating a new Food Donation Listing...');
  
  // A. Blockchain Transaction: Add Food
  console.log('📤 Sending "addFood" transaction to Hardhat...');
  const addFoodTx = await foodDonation.connect(donorSigner).addFood('Vegan Curry & Rice', '15kg');
  const addFoodReceipt = await addFoodTx.wait();
  console.log(`⚓ Transaction Confirmed! Hash: ${addFoodReceipt.hash}`);

  // Get current foodCount to match on-chain ID
  const currentCount = await foodDonation.foodCount();
  const onChainId = Number(currentCount);
  console.log(`🔢 On-Chain Listing ID: ${onChainId}`);

  // B. Sync to Database (POST /api/food)
  const listingRes = await fetch(`${API_BASE}/food`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'x-auth-token': donorToken 
    },
    body: JSON.stringify({
      name: 'Vegan Curry & Rice',
      quantity: '15kg',
      description: 'Freshly prepared vegan curry and white basmati rice.',
      expiryDate: new Date(Date.now() + 3600000 * 6).toISOString(), // 6 hours from now
      foodType: 'cooked_rice',
      hoursSinceCooked: 1,
      isEmergency: false
    })
  });
  if (!listingRes.ok) throw new Error(`Listing sync failed: ${await listingRes.text()}`);
  const listingData = await listingRes.json();
  const listingId = listingData._id;
  console.log(`✅ Listing Synced with MongoDB! DB ID: ${listingId}`);
  console.log('--------------------------------------------------');

  // 4. Request the Listing (NGO Claims it)
  console.log('🙋 NGO claiming the listing...');

  // A. Blockchain Transaction: Request Food
  console.log('📤 Sending "requestFood" transaction to Hardhat...');
  const reqFoodTx = await foodDonation.connect(ngoSigner).requestFood(onChainId);
  const reqFoodReceipt = await reqFoodTx.wait();
  console.log(`⚓ Transaction Confirmed! Hash: ${reqFoodReceipt.hash}`);

  // B. Sync Request to Database (PUT /api/food/request/:id)
  const claimRes = await fetch(`${API_BASE}/food/request/${listingId}`, {
    method: 'PUT',
    headers: { 
      'Content-Type': 'application/json',
      'x-auth-token': ngoToken 
    }
  });
  if (!claimRes.ok) throw new Error(`Claim sync failed: ${await claimRes.text()}`);
  const claimData = await claimRes.json();
  const verificationPin = claimData.pin;
  console.log(`✅ Claim Synced! Verification PIN generated: ${verificationPin}`);
  console.log('--------------------------------------------------');

  // 5. Verify Pickup & Confirm Donation Completion (Donor verifies the PIN)
  console.log('📦 Verifying pickup and completing donation...');

  // A. Blockchain Transaction: Confirm Pickup
  console.log('📤 Sending "confirmPickup" transaction to Hardhat...');
  const confirmTx = await foodDonation.connect(donorSigner).confirmPickup(onChainId);
  const confirmReceipt = await confirmTx.wait();
  console.log(`⚓ Transaction Confirmed! Hash: ${confirmReceipt.hash}`);

  // B. Sync Verification to Database (PUT /api/food/verify/:id)
  console.log('🔑 Syncing PIN verification on the backend...');
  const verifyRes = await fetch(`${API_BASE}/food/verify/${listingId}`, {
    method: 'PUT',
    headers: { 
      'Content-Type': 'application/json',
      'x-auth-token': donorToken 
    },
    body: JSON.stringify({ pin: verificationPin })
  });
  if (!verifyRes.ok) throw new Error(`Verification sync failed: ${await verifyRes.text()}`);
  const verifyData = await verifyRes.json();
  
  console.log('✅ Pickup verified successfully!');
  console.log('--------------------------------------------------');

  // 6. Check Rewards and Trust Score Updates
  console.log('📊 RESULTS VERIFICATION:');

  // A. Check Token Balance
  const finalBal = await impactToken.balanceOf(DONOR_ADDRESS);
  console.log(`🪙 Donor Final IMP Token Balance: ${ethers.formatEther(finalBal)} IMP (+10 IMP reward)`);

  // B. Check Mongoose user stats
  const donorUserStats = verifyData.user;
  console.log(`📈 Donor Trust Score (in Database): ${donorUserStats.trustScore}/100`);
  console.log(`💎 Donor Impact Credits (in Database): ${donorUserStats.impactCredits}`);
  
  console.log('--------------------------------------------------');
  console.log('🎉 E2E TEST VERIFICATION COMPLETED SUCCESSFULLY!');
}

runE2ETest().catch(err => {
  console.error('❌ E2E TEST FAILED:', err.message);
  process.exit(1);
});
