const hre = require("hardhat");

async function main() {
  console.log("Deploying OracleAI contracts to QIE Blockchain...\n");

  // Get signers
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);
  console.log("Account balance:", (await deployer.getBalance()).toString(), "\n");

  // Deploy OracleAggregator
  console.log("Deploying OracleAggregator...");
  const OracleAggregator = await hre.ethers.getContractFactory("OracleAggregator");
  const oracleAggregator = await OracleAggregator.deploy();
  await oracleAggregator.deployed();
  console.log("✓ OracleAggregator deployed to:", oracleAggregator.address);

  // Deploy ValidatorRewards
  console.log("\nDeploying ValidatorRewards...");
  const ValidatorRewards = await hre.ethers.getContractFactory("ValidatorRewards");
  const validatorRewards = await ValidatorRewards.deploy();
  await validatorRewards.deployed();
  console.log("✓ ValidatorRewards deployed to:", validatorRewards.address);

  // Deploy PredictionMarket
  console.log("\nDeploying PredictionMarket...");
  const PredictionMarket = await hre.ethers.getContractFactory("PredictionMarket");
  const predictionMarket = await PredictionMarket.deploy(
    oracleAggregator.address,
    validatorRewards.address
  );
  await predictionMarket.deployed();
  console.log("✓ PredictionMarket deployed to:", predictionMarket.address);

  // Deploy QIEDEXIntegration
  console.log("\nDeploying QIEDEXIntegration...");
  const QIEDEXIntegration = await hre.ethers.getContractFactory("QIEDEXIntegration");
  const qiedexIntegration = await QIEDEXIntegration.deploy(
    "0x0000000000000000000000000000000000000001" // Placeholder QIEDEX factory
  );
  await qiedexIntegration.deployed();
  console.log("✓ QIEDEXIntegration deployed to:", qiedexIntegration.address);

  // Deploy ReputationSystem
  console.log("\nDeploying ReputationSystem...");
  const ReputationSystem = await hre.ethers.getContractFactory("ReputationSystem");
  const reputationSystem = await ReputationSystem.deploy();
  await reputationSystem.deployed();
  console.log("✓ ReputationSystem deployed to:", reputationSystem.address);

  // Set PredictionMarket in ValidatorRewards
  console.log("\nConfiguring ValidatorRewards...");
  await validatorRewards.setPredictionMarket(predictionMarket.address);
  console.log("✓ ValidatorRewards configured");

  // Summary
  console.log("\n" + "=".repeat(70));
  console.log("DEPLOYMENT COMPLETE");
  console.log("=".repeat(70));
  console.log("OracleAggregator:    ", oracleAggregator.address);
  console.log("PredictionMarket:    ", predictionMarket.address);
  console.log("ValidatorRewards:    ", validatorRewards.address);
  console.log("QIEDEXIntegration:   ", qiedexIntegration.address);
  console.log("ReputationSystem:    ", reputationSystem.address);
  console.log("=".repeat(70));

  console.log("\nSaving deployment info...");
  const fs = require('fs');
  const deploymentInfo = {
    network: hre.network.name,
    deployer: deployer.address,
    timestamp: new Date().toISOString(),
    contracts: {
      OracleAggregator: oracleAggregator.address,
      PredictionMarket: predictionMarket.address,
      ValidatorRewards: validatorRewards.address,
      QIEDEXIntegration: qiedexIntegration.address,
      ReputationSystem: reputationSystem.address
    }
  };
  
  fs.writeFileSync(
    'deployment-info.json',
    JSON.stringify(deploymentInfo, null, 2)
  );
  console.log("✓ Deployment info saved to deployment-info.json");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
