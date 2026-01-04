const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("ValidatorRewards", function () {
  let validatorRewards;
  let owner;
  let validator1;
  let validator2;
  let user;

  const MIN_STAKE = ethers.parseEther("1000");

  beforeEach(async function () {
    [owner, validator1, validator2, user] = await ethers.getSigners();

    const ValidatorRewards = await ethers.getContractFactory("ValidatorRewards");
    validatorRewards = await ValidatorRewards.deploy();
    await validatorRewards.waitForDeployment();
  });

  describe("Validator Registration", function () {
    it("Should register validator with sufficient stake", async function () {
      await expect(
        validatorRewards.connect(validator1).registerValidator({ value: MIN_STAKE })
      ).to.emit(validatorRewards, "ValidatorRegistered");

      const info = await validatorRewards.getValidatorInfo(validator1.address);
      expect(info.stake).to.equal(MIN_STAKE);
      expect(info.active).to.be.true;
    });

    it("Should revert if stake is insufficient", async function () {
      await expect(
        validatorRewards.connect(validator1).registerValidator({ 
          value: ethers.parseEther("100") 
        })
      ).to.be.revertedWith("Insufficient stake");
    });

    it("Should revert if already registered", async function () {
      await validatorRewards.connect(validator1).registerValidator({ value: MIN_STAKE });
      
      await expect(
        validatorRewards.connect(validator1).registerValidator({ value: MIN_STAKE })
      ).to.be.revertedWith("Already registered");
    });
  });

  describe("Stake Management", function () {
    beforeEach(async function () {
      await validatorRewards.connect(validator1).registerValidator({ value: MIN_STAKE });
    });

    it("Should allow adding stake", async function () {
      const additionalStake = ethers.parseEther("500");
      
      await expect(
        validatorRewards.connect(validator1).addStake({ value: additionalStake })
      ).to.emit(validatorRewards, "StakeUpdated");

      const info = await validatorRewards.getValidatorInfo(validator1.address);
      expect(info.stake).to.equal(MIN_STAKE + additionalStake);
    });
  });

  describe("Fee Distribution", function () {
    beforeEach(async function () {
      await validatorRewards.connect(validator1).registerValidator({ value: MIN_STAKE });
      await validatorRewards.connect(validator2).registerValidator({ value: MIN_STAKE });
    });

    it("Should distribute fees to validators", async function () {
      const fees = ethers.parseEther("10");
      
      await expect(
        validatorRewards.connect(user).distributeFees({ value: fees })
      ).to.emit(validatorRewards, "FeesDistributed");

      const info1 = await validatorRewards.getValidatorInfo(validator1.address);
      const info2 = await validatorRewards.getValidatorInfo(validator2.address);
      
      expect(info1.rewards).to.be.gt(0);
      expect(info2.rewards).to.be.gt(0);
    });
  });

  describe("Reward Claims", function () {
    beforeEach(async function () {
      await validatorRewards.connect(validator1).registerValidator({ value: MIN_STAKE });
      await validatorRewards.connect(validator2).registerValidator({ value: MIN_STAKE });
      await validatorRewards.distributeFees({ value: ethers.parseEther("10") });
    });

    it("Should allow claiming rewards after cooldown", async function () {
      // Fast forward time
      await ethers.provider.send("evm_increaseTime", [86400]); // 1 day
      await ethers.provider.send("evm_mine");

      await expect(
        validatorRewards.connect(validator1).claimRewards()
      ).to.emit(validatorRewards, "RewardsClaimed");

      const info = await validatorRewards.getValidatorInfo(validator1.address);
      expect(info.rewards).to.equal(0);
    });

    it("Should revert if claiming before cooldown", async function () {
      await expect(
        validatorRewards.connect(validator1).claimRewards()
      ).to.be.revertedWith("Claim cooldown active");
    });
  });

  describe("Validator Count", function () {
    it("Should track validator count correctly", async function () {
      await validatorRewards.connect(validator1).registerValidator({ value: MIN_STAKE });
      await validatorRewards.connect(validator2).registerValidator({ value: MIN_STAKE });

      const [total, active] = await validatorRewards.getValidatorCount();
      expect(total).to.equal(2);
      expect(active).to.equal(2);
    });
  });
});
