require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

const DEPLOYER_PRIVATE_KEY = process.env.PRIVATE_KEY || "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";
const QIE_TESTNET_RPC = process.env.QIE_RPC_URL || "https://www.testnet.qie.digital";
const QIE_MAINNET_RPC = "https://rpc1mainnet.qie.digital/"; // Official from docs

module.exports = {
  solidity: {
    version: "0.8.20",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
      viaIR: true,
    },
  },
  networks: {
    hardhat: {
      chainId: 31337,
      allowUnlimitedContractSize: true,
    },
    qieTestnet: {
      url: QIE_TESTNET_RPC,
      chainId: 1983, // Verified from official Telegram
      accounts: [DEPLOYER_PRIVATE_KEY],
      gasPrice: 1000000000,
      timeout: 60000,
    },
    qieMainnet: {
      url: QIE_MAINNET_RPC,
      chainId: 1990, // Verified from RPC: 0x7c6 = 1990
      accounts: [DEPLOYER_PRIVATE_KEY],
      gasPrice: 1000000000,
      timeout: 60000,
    },
  },
  gasReporter: {
    enabled: process.env.REPORT_GAS === "true",
    currency: "USD",
    coinmarketcap: process.env.COINMARKETCAP_API_KEY,
    outputFile: "gas-report.txt",
    noColors: true,
  },
  paths: {
    sources: "./contracts",
    tests: "./test",
    cache: "./cache",
    artifacts: "./artifacts",
  },
  mocha: {
    timeout: 40000,
  },
};
