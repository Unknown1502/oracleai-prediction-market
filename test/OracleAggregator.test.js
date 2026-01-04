const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("OracleAggregator", function () {
  let oracleAggregator;
  let owner;
  let oracle1;
  let oracle2;

  beforeEach(async function () {
    [owner, oracle1, oracle2] = await ethers.getSigners();

    const OracleAggregator = await ethers.getContractFactory("OracleAggregator");
    oracleAggregator = await OracleAggregator.deploy();
    await oracleAggregator.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should set the correct owner", async function () {
      expect(await oracleAggregator.owner()).to.equal(owner.address);
    });

    it("Should initialize oracle names", async function () {
      expect(await oracleAggregator.oracleNames(0)).to.equal("BTC/USD");
      expect(await oracleAggregator.oracleNames(1)).to.equal("ETH/USD");
      expect(await oracleAggregator.oracleNames(6)).to.equal("QIE/USD");
    });
  });

  describe("Oracle Registration", function () {
    it("Should register oracle successfully", async function () {
      await expect(
        oracleAggregator.registerOracle(0, oracle1.address)
      ).to.emit(oracleAggregator, "OracleRegistered");

      expect(await oracleAggregator.oracles(0)).to.equal(oracle1.address);
      expect(await oracleAggregator.isOracleActive(0)).to.be.true;
    });

    it("Should revert if oracle ID is invalid", async function () {
      await expect(
        oracleAggregator.registerOracle(10, oracle1.address)
      ).to.be.revertedWith("Invalid oracle ID");
    });

    it("Should revert if address is zero", async function () {
      await expect(
        oracleAggregator.registerOracle(0, ethers.ZeroAddress)
      ).to.be.revertedWith("Invalid oracle address");
    });

    it("Should only allow owner to register oracles", async function () {
      await expect(
        oracleAggregator.connect(oracle1).registerOracle(0, oracle2.address)
      ).to.be.reverted;
    });
  });

  describe("Oracle Deactivation", function () {
    beforeEach(async function () {
      await oracleAggregator.registerOracle(0, oracle1.address);
    });

    it("Should deactivate oracle successfully", async function () {
      await expect(
        oracleAggregator.deactivateOracle(0)
      ).to.emit(oracleAggregator, "OracleDeactivated");

      expect(await oracleAggregator.isOracleActive(0)).to.be.false;
    });
  });

  describe("Oracle Information", function () {
    it("Should return correct oracle name", async function () {
      const name = await oracleAggregator.getOracleName(0);
      expect(name).to.equal("BTC/USD");
    });
  });

  describe("Pause Functionality", function () {
    it("Should pause contract", async function () {
      await oracleAggregator.pause();
      expect(await oracleAggregator.paused()).to.be.true;
    });

    it("Should unpause contract", async function () {
      await oracleAggregator.pause();
      await oracleAggregator.unpause();
      expect(await oracleAggregator.paused()).to.be.false;
    });
  });
});
