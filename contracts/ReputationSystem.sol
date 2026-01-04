// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title ReputationSystem
 * @notice Tracks AI prediction accuracy and user reputation on-chain
 * @dev Provides transparency for AI model performance
 */
contract ReputationSystem is Ownable {
    
    // AI Model tracking
    struct AIModel {
        string modelId;
        uint256 totalPredictions;
        uint256 correctPredictions;
        uint256 totalConfidence;
        uint256 lastUpdateTime;
        bool isActive;
    }
    
    // User reputation
    struct UserReputation {
        uint256 totalBets;
        uint256 wonBets;
        uint256 totalVolume;
        uint256 profitLoss;
        uint256 reputationScore;
        uint256 level;
    }
    
    // Storage
    mapping(string => AIModel) public aiModels;
    mapping(address => UserReputation) public userReputations;
    string[] public modelIds;
    
    // Reputation tiers
    uint256 public constant BRONZE_THRESHOLD = 10;
    uint256 public constant SILVER_THRESHOLD = 50;
    uint256 public constant GOLD_THRESHOLD = 200;
    uint256 public constant PLATINUM_THRESHOLD = 1000;
    
    // Events
    event ModelRegistered(string indexed modelId);
    event ModelPredictionRecorded(string indexed modelId, bool correct, uint256 confidence);
    event UserReputationUpdated(address indexed user, uint256 newScore, uint256 newLevel);
    
    constructor() Ownable(msg.sender) {}
    
    /**
     * @notice Register a new AI model
     * @param modelId Unique model identifier
     */
    function registerModel(string memory modelId) external onlyOwner {
        require(bytes(modelId).length > 0, "Invalid model ID");
        require(!aiModels[modelId].isActive, "Model already exists");
        
        aiModels[modelId] = AIModel({
            modelId: modelId,
            totalPredictions: 0,
            correctPredictions: 0,
            totalConfidence: 0,
            lastUpdateTime: block.timestamp,
            isActive: true
        });
        
        modelIds.push(modelId);
        
        emit ModelRegistered(modelId);
    }
    
    /**
     * @notice Record AI model prediction result
     * @param modelId The model identifier
     * @param correct Whether prediction was correct
     * @param confidence Confidence score (0-100)
     */
    function recordPrediction(
        string memory modelId,
        bool correct,
        uint256 confidence
    ) external onlyOwner {
        AIModel storage model = aiModels[modelId];
        require(model.isActive, "Model not active");
        require(confidence <= 100, "Invalid confidence");
        
        model.totalPredictions++;
        if (correct) {
            model.correctPredictions++;
        }
        model.totalConfidence += confidence;
        model.lastUpdateTime = block.timestamp;
        
        emit ModelPredictionRecorded(modelId, correct, confidence);
    }
    
    /**
     * @notice Get AI model accuracy
     * @param modelId The model identifier
     * @return accuracy Accuracy percentage (0-100)
     * @return totalPredictions Total predictions made
     * @return avgConfidence Average confidence score
     */
    function getModelAccuracy(string memory modelId) 
        external 
        view 
        returns (
            uint256 accuracy,
            uint256 totalPredictions,
            uint256 avgConfidence
        ) 
    {
        AIModel memory model = aiModels[modelId];
        require(model.isActive, "Model not active");
        
        if (model.totalPredictions == 0) {
            return (0, 0, 0);
        }
        
        accuracy = (model.correctPredictions * 100) / model.totalPredictions;
        avgConfidence = model.totalConfidence / model.totalPredictions;
        
        return (accuracy, model.totalPredictions, avgConfidence);
    }
    
    /**
     * @notice Update user reputation after prediction
     * @param user User address
     * @param betAmount Bet amount
     * @param won Whether user won
     * @param payout Payout amount
     */
    function updateUserReputation(
        address user,
        uint256 betAmount,
        bool won,
        uint256 payout
    ) external onlyOwner {
        UserReputation storage reputation = userReputations[user];
        
        reputation.totalBets++;
        reputation.totalVolume += betAmount;
        
        if (won) {
            reputation.wonBets++;
            reputation.profitLoss += payout;
        } else {
            reputation.profitLoss -= betAmount;
        }
        
        // Calculate reputation score
        uint256 winRate = (reputation.wonBets * 100) / reputation.totalBets;
        reputation.reputationScore = (winRate * reputation.totalVolume) / 1 ether;
        
        // Update level
        if (reputation.reputationScore >= PLATINUM_THRESHOLD) {
            reputation.level = 4;
        } else if (reputation.reputationScore >= GOLD_THRESHOLD) {
            reputation.level = 3;
        } else if (reputation.reputationScore >= SILVER_THRESHOLD) {
            reputation.level = 2;
        } else if (reputation.reputationScore >= BRONZE_THRESHOLD) {
            reputation.level = 1;
        }
        
        emit UserReputationUpdated(user, reputation.reputationScore, reputation.level);
    }
    
    /**
     * @notice Get user reputation details
     * @param user User address
     * @return totalBets Total bets placed
     * @return wonBets Total bets won
     * @return winRate Win rate percentage
     * @return reputationScore Reputation score
     * @return level User level (0-4)
     */
    function getUserReputation(address user) 
        external 
        view 
        returns (
            uint256 totalBets,
            uint256 wonBets,
            uint256 winRate,
            uint256 reputationScore,
            uint256 level
        ) 
    {
        UserReputation memory reputation = userReputations[user];
        
        if (reputation.totalBets == 0) {
            return (0, 0, 0, 0, 0);
        }
        
        winRate = (reputation.wonBets * 100) / reputation.totalBets;
        
        return (
            reputation.totalBets,
            reputation.wonBets,
            winRate,
            reputation.reputationScore,
            reputation.level
        );
    }
    
    /**
     * @notice Get level name
     * @param level Level number
     * @return name Level name
     */
    function getLevelName(uint256 level) external pure returns (string memory) {
        if (level == 0) return "Novice";
        if (level == 1) return "Bronze";
        if (level == 2) return "Silver";
        if (level == 3) return "Gold";
        if (level == 4) return "Platinum";
        return "Unknown";
    }
    
    /**
     * @notice Get all registered models
     * @return models Array of model IDs
     */
    function getAllModels() external view returns (string[] memory) {
        return modelIds;
    }
}
