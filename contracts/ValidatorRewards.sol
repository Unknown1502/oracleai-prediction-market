// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title ValidatorRewards
 * @notice Distributes transaction fees to QIE network validators
 * @dev Validators register and receive proportional fee distribution
 */
contract ValidatorRewards is Ownable, ReentrancyGuard {
    
    // Validator information
    struct Validator {
        address validatorAddress;
        uint256 stake;
        uint256 rewardsEarned;
        uint256 lastClaimTime;
        bool isActive;
    }
    
    // Validator registry
    mapping(address => Validator) public validators;
    address[] public validatorList;
    
    // Reward pool
    uint256 public totalRewardPool;
    uint256 public totalStake;
    uint256 public pendingDistribution;
    
    // Constants
    uint256 public constant MIN_STAKE = 1000 ether; // 1000 QIE minimum stake
    uint256 public constant CLAIM_COOLDOWN = 1 days;
    
    // Events
    event ValidatorRegistered(address indexed validator, uint256 stake);
    event ValidatorDeactivated(address indexed validator);
    event StakeUpdated(address indexed validator, uint256 newStake);
    event FeesDistributed(uint256 amount);
    event RewardsClaimed(address indexed validator, uint256 amount);
    
    constructor() Ownable(msg.sender) {}
    
    /**
     * @notice Register as a validator
     */
    function registerValidator() external payable {
        require(msg.value >= MIN_STAKE, "Insufficient stake");
        require(!validators[msg.sender].isActive, "Already registered");
        
        validators[msg.sender] = Validator({
            validatorAddress: msg.sender,
            stake: msg.value,
            rewardsEarned: 0,
            lastClaimTime: block.timestamp,
            isActive: true
        });
        
        validatorList.push(msg.sender);
        totalStake += msg.value;
        
        emit ValidatorRegistered(msg.sender, msg.value);
    }
    
    /**
     * @notice Add stake to existing validator position
     */
    function addStake() external payable {
        Validator storage validator = validators[msg.sender];
        require(validator.isActive, "Not a validator");
        require(msg.value > 0, "Invalid stake amount");
        
        validator.stake += msg.value;
        totalStake += msg.value;
        
        emit StakeUpdated(msg.sender, validator.stake);
    }
    
    /**
     * @notice Distribute fees to all active validators
     */
    function distributeFees() external payable nonReentrant {
        require(msg.value > 0, "No fees to distribute");
        
        pendingDistribution += msg.value;
        totalRewardPool += msg.value;
        
        // Calculate rewards for each validator based on stake
        uint256 totalActiveStake = 0;
        for (uint256 i = 0; i < validatorList.length; i++) {
            if (validators[validatorList[i]].isActive) {
                totalActiveStake += validators[validatorList[i]].stake;
            }
        }
        
        if (totalActiveStake > 0) {
            for (uint256 i = 0; i < validatorList.length; i++) {
                address validatorAddr = validatorList[i];
                Validator storage validator = validators[validatorAddr];
                
                if (validator.isActive) {
                    uint256 reward = (msg.value * validator.stake) / totalActiveStake;
                    validator.rewardsEarned += reward;
                }
            }
            
            pendingDistribution = 0;
        }
        
        emit FeesDistributed(msg.value);
    }
    
    /**
     * @notice Claim accumulated rewards
     */
    function claimRewards() external nonReentrant {
        Validator storage validator = validators[msg.sender];
        require(validator.isActive, "Not an active validator");
        require(validator.rewardsEarned > 0, "No rewards to claim");
        require(
            block.timestamp >= validator.lastClaimTime + CLAIM_COOLDOWN,
            "Claim cooldown active"
        );
        
        uint256 amount = validator.rewardsEarned;
        validator.rewardsEarned = 0;
        validator.lastClaimTime = block.timestamp;
        
        (bool success,) = payable(msg.sender).call{value: amount}("");
        require(success, "Transfer failed");
        
        emit RewardsClaimed(msg.sender, amount);
    }
    
    /**
     * @notice Deactivate validator and withdraw stake
     */
    function deactivateValidator() external nonReentrant {
        Validator storage validator = validators[msg.sender];
        require(validator.isActive, "Not an active validator");
        
        // Claim any pending rewards first
        if (validator.rewardsEarned > 0) {
            uint256 rewards = validator.rewardsEarned;
            validator.rewardsEarned = 0;
            (bool success1,) = payable(msg.sender).call{value: rewards}("");
            require(success1, "Reward transfer failed");
        }
        
        // Return stake
        uint256 stake = validator.stake;
        validator.stake = 0;
        validator.isActive = false;
        totalStake -= stake;
        
        (bool success2,) = payable(msg.sender).call{value: stake}("");
        require(success2, "Stake transfer failed");
        
        emit ValidatorDeactivated(msg.sender);
    }
    
    /**
     * @notice Get validator information
     * @param validatorAddress The validator address
     * @return stake Current stake
     * @return rewards Earned rewards
     * @return active Is validator active
     */
    function getValidatorInfo(address validatorAddress) 
        external 
        view 
        returns (uint256 stake, uint256 rewards, bool active) 
    {
        Validator memory validator = validators[validatorAddress];
        return (validator.stake, validator.rewardsEarned, validator.isActive);
    }
    
    /**
     * @notice Get all active validators
     * @return activeValidators Array of active validator addresses
     */
    function getActiveValidators() external view returns (address[] memory) {
        uint256 activeCount = 0;
        for (uint256 i = 0; i < validatorList.length; i++) {
            if (validators[validatorList[i]].isActive) {
                activeCount++;
            }
        }
        
        address[] memory activeValidators = new address[](activeCount);
        uint256 index = 0;
        for (uint256 i = 0; i < validatorList.length; i++) {
            if (validators[validatorList[i]].isActive) {
                activeValidators[index] = validatorList[i];
                index++;
            }
        }
        
        return activeValidators;
    }
    
    /**
     * @notice Get total number of validators
     * @return total Total validators
     * @return active Active validators
     */
    function getValidatorCount() external view returns (uint256 total, uint256 active) {
        uint256 activeCount = 0;
        for (uint256 i = 0; i < validatorList.length; i++) {
            if (validators[validatorList[i]].isActive) {
                activeCount++;
            }
        }
        return (validatorList.length, activeCount);
    }
    
    /**
     * @notice Receive function to accept fees
     */
    receive() external payable {
        pendingDistribution += msg.value;
        totalRewardPool += msg.value;
    }
}
