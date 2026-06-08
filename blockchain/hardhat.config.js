require("@nomicfoundation/hardhat-toolbox");
const path = require("path");

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: "0.8.20",

  networks: {
    // ── Local persistent node ──────────────────────────────────────────────
    localhost: {
      url: "http://127.0.0.1:8545"
    },

    // ── Hardhat in-process network with persistence ────────────────────────
    hardhat: {
      mining: {
        auto: true,
        interval: 0
      },
      // Persist chain state to disk so data survives node restarts
      db: {
        enabled: true,
        path: path.join(__dirname, "chain-data", "hardhat-db")
      },
      accounts: {
        mnemonic: "test test test test test test test test test test test junk",
        count: 20,
        accountsBalance: "10000000000000000000000" // 10000 ETH each
      }
    }
  },

  paths: {
    artifacts: "./artifacts",
    cache:     "./cache",
    sources:   "./contracts",
    tests:     "./test"
  }
};
