import { ethers } from 'ethers';
import FoodDonationABI from '../abis/FoodDonation.json';
import ImpactTokenABI from '../abis/ImpactToken.json';

const FOOD_DONATION_ADDRESS = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";
const IMPACT_TOKEN_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

export const connectWallet = async () => {
  if (window.ethereum) {
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      if (accounts && accounts[0]) {
        return accounts[0];
      }
    } catch (error) {
      console.warn("[Web3 Fallback] MetaMask connection rejected or locked. Falling back to local wallet address.");
    }
  }
  
  // Local Fallback Address
  try {
    const userRaw = localStorage.getItem('user');
    const user = userRaw ? JSON.parse(userRaw) : null;
    if (user && user.role === 'ngo') {
      return "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC"; // NGO test account
    }
    return "0x70997970C51812dc3A010C7d01b50e0d17dc79C8"; // Donor test account
  } catch (e) {
    return "0x70997970C51812dc3A010C7d01b50e0d17dc79C8";
  }
};

export const getContract = async () => {
  if (window.ethereum) {
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      return new ethers.Contract(FOOD_DONATION_ADDRESS, FoodDonationABI.abi, signer);
    } catch (e) {
      console.warn("[Web3 Fallback] MetaMask signer failed or locked. Falling back to local JSON-RPC provider.", e.message);
    }
  }

  // Local JSON-RPC Fallback
  const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");
  let key = "0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d"; // Donor private key (Account #1)
  try {
    const userRaw = localStorage.getItem('user');
    const user = userRaw ? JSON.parse(userRaw) : null;
    if (user && user.role === 'ngo') {
      key = "0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a"; // NGO private key (Account #2)
    }
  } catch (e) {}
  
  const signer = new ethers.Wallet(key, provider);
  return new ethers.Contract(FOOD_DONATION_ADDRESS, FoodDonationABI.abi, signer);
};

export const getTokenContract = async () => {
  if (window.ethereum) {
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      return new ethers.Contract(IMPACT_TOKEN_ADDRESS, ImpactTokenABI.abi, signer);
    } catch (e) {
      console.warn("[Web3 Fallback] MetaMask token contract failed or locked. Falling back to local JSON-RPC provider.", e.message);
    }
  }

  // Local JSON-RPC Fallback
  const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");
  let key = "0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d"; // Donor private key (Account #1)
  try {
    const userRaw = localStorage.getItem('user');
    const user = userRaw ? JSON.parse(userRaw) : null;
    if (user && user.role === 'ngo') {
      key = "0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a"; // NGO private key (Account #2)
    }
  } catch (e) {}

  const signer = new ethers.Wallet(key, provider);
  return new ethers.Contract(IMPACT_TOKEN_ADDRESS, ImpactTokenABI.abi, signer);
};
