const hre = require("hardhat");

async function main() {
  console.log("Deploying OracleAI contracts to QIE Blockchain...\n");

  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);
  console.log("Account balance:", (await hre.ethers.provider.getBalance(deployer.address)).toString());

  // Deploy OracleAggregator
  console.log("\n1. Deploying OracleAggregator...");
  const OracleAggregator = await hre.ethers.getContractFactory("OracleAggregator");
  const oracleAggregator = await OracleAggregator.deploy();
  await oracleAggregator.waitForDeployment();
  const oracleAggregatorAddress = await oracleAggregator.getAddress();
  console.log("OracleAggregator deployed to:", oracleAggregatorAddress);

  // Deploy ValidatorRewards
  console.log("\n2. Deploying ValidatorRewards...");
  const ValidatorRewards = await hre.ethers.getContractFactory("ValidatorRewards");
  const validatorRewards = await ValidatorRewards.deploy();
  await validatorRewards.waitForDeployment();
  const validatorRewardsAddress = await validatorRewards.getAddress();
  console.log("ValidatorRewards deployed to:", validatorRewardsAddress);

  // Deploy PredictionMarket
  console.log("\n3. Deploying PredictionMarket...");
  const PredictionMarket = await hre.ethers.getContractFactory("PredictionMarket");
  const predictionMarket = await PredictionMarket.deploy(
    oracleAggregatorAddress,
    validatorRewardsAddress
  );
  await predictionMarket.waitForDeployment();
  const predictionMarketAddress = await predictionMarket.getAddress();
  console.log("PredictionMarket deployed to:", predictionMarketAddress);

  // Deploy QIEDEXIntegration (placeholder factory address)
  console.log("\n4. Deploying QIEDEXIntegration...");
  const QIEDEXIntegration = await hre.ethers.getContractFactory("QIEDEXIntegration");
  const qiedexFactory = process.env.QIEDEX_FACTORY_ADDRESS || "0x0000000000000000000000000000000000000010";
  const qiedexIntegration = await QIEDEXIntegration.deploy(qiedexFactory);
  await qiedexIntegration.waitForDeployment();
  const qiedexIntegrationAddress = await qiedexIntegration.getAddress();
  console.log("QIEDEXIntegration deployed to:", qiedexIntegrationAddress);

  // Deploy ReputationSystem
  console.log("\n5. Deploying ReputationSystem...");
  const ReputationSystem = await hre.ethers.getContractFactory("ReputationSystem");
  const reputationSystem = await ReputationSystem.deploy();
  await reputationSystem.waitForDeployment();
  const reputationSystemAddress = await reputationSystem.getAddress();
  console.log("ReputationSystem deployed to:", reputationSystemAddress);

  // Register oracles (with placeholder addresses)
  console.log("\n6. Registering oracles...");
  const oracleAddresses = [
    process.env.ORACLE_BTC_USD || "0x0000000000000000000000000000000000000001",
    process.env.ORACLE_ETH_USD || "0x0000000000000000000000000000000000000002",
    process.env.ORACLE_EUR_USD || "0x0000000000000000000000000000000000000003",
    process.env.ORACLE_GBP_USD || "0x0000000000000000000000000000000000000004",
    process.env.ORACLE_GOLD_USD || "0x0000000000000000000000000000000000000005",
    process.env.ORACLE_OIL_USD || "0x0000000000000000000000000000000000000006",
    process.env.ORACLE_QIE_USD || "0x0000000000000000000000000000000000000007",
  ];

  for (let i = 0; i < oracleAddresses.length; i++) {
    console.log(`Registering oracle ${i}...`);
    await oracleAggregator.registerOracle(i, oracleAddresses[i]);
  }

  // Register AI model
  console.log("\n7. Registering AI model...");
  await reputationSystem.registerModel("LSTM_v1");

  // Summary
  console.log("\n========================================");
  console.log("DEPLOYMENT SUMMARY");
  console.log("========================================");
  console.log("Network:", hre.network.name);
  console.log("Deployer:", deployer.address);
  console.log("\nContract Addresses:");
  console.log("--------------------");
  console.log("OracleAggregator:", oracleAggregatorAddress);
  console.log("ValidatorRewards:", validatorRewardsAddress);
  console.log("PredictionMarket:", predictionMarketAddress);
  console.log("QIEDEXIntegration:", qiedexIntegrationAddress);
  console.log("ReputationSystem:", reputationSystemAddress);
  console.log("========================================\n");

  // Save deployment info
  const fs = require("fs");
  const deploymentInfo = {
    network: hre.network.name,
    deployer: deployer.address,
    timestamp: new Date().toISOString(),
    contracts: {
      OracleAggregator: oracleAggregatorAddress,
      ValidatorRewards: validatorRewardsAddress,
      PredictionMarket: predictionMarketAddress,
      QIEDEXIntegration: qiedexIntegrationAddress,
      ReputationSystem: reputationSystemAddress,
    },
  };

  fs.writeFileSync(
    "deployment-info.json",
    JSON.stringify(deploymentInfo, null, 2)
  );
  console.log("Deployment info saved to deployment-info.json");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
