# Blockchain-Based Food Waste Reduction and Redistribution Platform

> A decentralized, full-stack Web3 platform connecting food donors (restaurants, individuals) with NGOs to reduce food waste, incentivized by blockchain-based Impact Tokens.

## 📌 Overview
Food waste is a critical global challenge while millions suffer from hunger. This platform bridges the gap by providing a transparent, immutable ledger for food donations. Donors can list surplus food, and verified NGOs can claim it. To encourage participation, the system leverages smart contracts to automatically reward donors with **Impact Tokens** upon successful food delivery and verification.

## ✨ Key Features
- **Decentralized Food Marketplace:** A transparent listing system where donors post surplus food and NGOs claim it in real-time.
- **Impact Token (ERC-20):** Donors are automatically rewarded with custom utility tokens (`ImpactToken.sol`) governed by smart contracts.
- **Role-Based Dashboards:** Dedicated React.js interfaces for Donors, NGOs, and Administrators.
- **Leaderboard System:** Gamified experience tracking the highest contributors based on tokens earned.
- **Immutable Audit Trail:** All donation life-cycles (listing, claiming, delivery) are recorded on the blockchain ensuring complete transparency.

## 💻 Technology Stack
- **Frontend:** React.js, Vite, HTML5, CSS3
- **Backend:** Node.js, Express.js
- **Blockchain / Web3:** Solidity, Hardhat, Ethers.js
- **Smart Contracts:** `FoodDonation.sol`, `ImpactToken.sol`
- **Other Tools:** GitHub, VS Code

## 🏗️ Architecture & Flow
1. **Listing:** A donor creates a food listing. The backend records the metadata, and the blockchain registers the listing ID.
2. **Claiming:** An NGO browses the marketplace and claims the food. The smart contract updates the status.
3. **Fulfillment:** Once the NGO confirms receipt, the `FoodDonation.sol` contract triggers the `ImpactToken.sol` contract.
4. **Reward:** Tokens are minted and deposited into the donor's digital wallet automatically.

## 🚀 Installation and Setup
Follow these steps to run the project locally.

### Prerequisites
- Node.js installed.
- MetaMask extension installed in your browser.
- Hardhat (for local blockchain simulation).

### Steps
```bash
# 1. Clone the repository
git clone https://github.com/subhashchandra1224/blockchain-food-donation.git
cd blockchain-food-donation

# 2. Start the Local Blockchain & Deploy Contracts
cd blockchain
npm install
npx hardhat node
# (In a new terminal window, deploy the contracts)
npx hardhat run scripts/deploy.js --network localhost

# 3. Start the Backend Server
cd ../server
npm install
npm start

# 4. Start the Frontend Application
cd ../client
npm install
npm run dev
```

## 🔮 Future Enhancements
- [ ] Deploy smart contracts to a public testnet (e.g., Sepolia or Polygon Mumbai).
- [ ] Implement AI-based route optimization for NGOs to pick up food efficiently.
- [ ] Add integration for real-time mobile notifications.

---
*Developed by [Subhash Kundurthy](https://github.com/subhashchandra1224)*
