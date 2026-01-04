const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("PredictionMarket", function () {
  let oracleAggregator;
  let validatorRewards;
  let predictionMarket;
  let mockOracle;
  let owner;
  let user1;
  let user2;

  beforeEach(async function () {
    [owner, user1, user2] = await ethers.getSigners();

    // Deploy MockOracle with initial price of 50000 (8 decimals)
    const MockOracle = await ethers.getContractFactory("MockOracle");
    mockOracle = await MockOracle.deploy(ethers.parseUnits("50000", 8), 8);
    await mockOracle.waitForDeployment();

    // Deploy OracleAggregator
    const OracleAggregator = await ethers.getContractFactory("OracleAggregator");
    oracleAggregator = await OracleAggregator.deploy();
    await oracleAggregator.waitForDeployment();

    // Deploy ValidatorRewards
    const ValidatorRewards = await ethers.getContractFactory("ValidatorRewards");
    validatorRewards = await ValidatorRewards.deploy();
    await validatorRewards.waitForDeployment();

    // Deploy PredictionMarket
    const PredictionMarket = await ethers.getContractFactory("PredictionMarket");
    predictionMarket = await PredictionMarket.deploy(
      await oracleAggregator.getAddress(),
      await validatorRewards.getAddress()
    );
    await predictionMarket.waitForDeployment();

    // Register the mock oracle
    await oracleAggregator.registerOracle(0, await mockOracle.getAddress());
  });

  describe("Deployment", function () {
    it("Should set the correct oracle aggregator", async function () {
      expect(await predictionMarket.oracleAggregator()).to.equal(
        await oracleAggregator.getAddress()
      );
    });

    it("Should set the correct validator rewards contract", async function () {
      expect(await predictionMarket.validatorRewards()).to.equal(
        await validatorRewards.getAddress()
      );
    });
  });

  describe("Place Prediction", function () {
    it("Should revert if bet is too small", async function () {
      await expect(
        predictionMarket.connect(user1).placePrediction(
          0,
          ethers.parseUnits("50000", 8),
          5,
          { value: ethers.parseEther("0.0001") }
        )
      ).to.be.revertedWith("Bet too small");
    });

    it("Should revert if predicted price is invalid", async function () {
      await expect(
        predictionMarket.connect(user1).placePrediction(
          0,
          0,
          5,
          { value: ethers.parseEther("0.1") }
        )
      ).to.be.revertedWith("Invalid predicted price");
    });

    it("Should place prediction successfully", async function () {
      const betAmount = ethers.parseEther("0.1");
      const predictedPrice = ethers.parseUnits("50000", 8);
      const duration = 5;

      await expect(
        predictionMarket.connect(user1).placePrediction(
          0,
          predictedPrice,
          duration,
          { value: betAmount }
        )
      ).to.emit(predictionMarket, "PredictionPlaced");
    });
  });

  describe("Statistics", function () {
    beforeEach(async function () {
      // Place a prediction
      await predictionMarket.connect(user1).placePrediction(
        0,
        ethers.parseUnits("50000", 8),
        5,
        { value: ethers.parseEther("0.1") }
      );
    });

    it("Should track global statistics", async function () {
      const stats = await predictionMarket.getGlobalStats();
      expect(stats.predictions).to.equal(1);
      expect(stats.volume).to.equal(ethers.parseEther("0.1"));
    });

    it("Should track user statistics", async function () {
      const userPredictions = await predictionMarket.getUserPredictions(user1.address);
      expect(userPredictions.length).to.equal(1);
    });
  });
});
