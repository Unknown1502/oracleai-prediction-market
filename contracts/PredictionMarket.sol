// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "./interfaces/IPredictionMarket.sol";
import "./OracleAggregator.sol";
import "./ValidatorRewards.sol";

/**
 * @title PredictionMarket
 * @notice Core prediction market with AI-assisted betting
 * @dev Handles prediction placement, settlement, and payouts
 */
contract PredictionMarket is IPredictionMarket, Ownable, ReentrancyGuard, Pausable {
    
    OracleAggregator public oracleAggregator;
    ValidatorRewards public validatorRewards;
    
    // Prediction storage
    mapping(uint256 => Prediction) public predictions;
    mapping(address => uint256[]) public userPredictions;
    uint256 public predictionCounter;
    
    // Market parameters
    uint256 public constant MIN_BET = 0.001 ether;
    uint256 public constant MAX_BET = 100 ether;
    uint256 public constant HOUSE_FEE_PERCENT = 2; // 2%
    uint256 public constant VALIDATOR_FEE_PERCENT = 1; // 1%
    uint256 public constant PRICE_TOLERANCE_PERCENT = 1; // 1% tolerance for wins
    
    // Duration limits
    uint256 public constant MIN_DURATION = 5 minutes;
    uint256 public constant MAX_DURATION = 7 days;
    
    // Statistics
    mapping(uint8 => uint256) public totalVolumeByOracle;
    mapping(address => uint256) public userTotalBets;
    mapping(address => uint256) public userWinnings;
    uint256 public totalPredictions;
    uint256 public totalVolume;
    uint256 public totalPayouts;
    
    // Treasury
    uint256 public treasuryBalance;
    
    // Events
    event TreasuryWithdraw(address indexed to, uint256 amount);
    event FeeCollected(uint256 houseFee, uint256 validatorFee);
    
    constructor(
        address _oracleAggregator,
        address payable _validatorRewards
    ) Ownable(msg.sender) {
        require(_oracleAggregator != address(0), "Invalid aggregator");
        require(_validatorRewards != address(0), "Invalid validator rewards");
        
        oracleAggregator = OracleAggregator(_oracleAggregator);
        validatorRewards = ValidatorRewards(_validatorRewards);
    }
    
    /**
     * @notice Place a new prediction
     * @param oracleId The oracle to predict on
     * @param predictedPrice The predicted price
     * @param durationMinutes Duration until settlement
     * @return predictionId The ID of the created prediction
     */
    function placePrediction(
        uint8 oracleId,
        int256 predictedPrice,
        uint256 durationMinutes
    ) 
        external 
        payable 
        override
        nonReentrant 
        whenNotPaused 
        returns (uint256 predictionId) 
    {
        require(msg.value >= MIN_BET, "Bet too small");
        require(msg.value <= MAX_BET, "Bet too large");
        require(predictedPrice > 0, "Invalid predicted price");
        
        uint256 duration = durationMinutes * 1 minutes;
        require(duration >= MIN_DURATION, "Duration too short");
        require(duration <= MAX_DURATION, "Duration too long");
        
        // Verify oracle exists and is active
        (int256 currentPrice,,) = oracleAggregator.getLatestPrice(oracleId);
        require(currentPrice > 0, "Oracle unavailable");
        
        // Calculate fees
        uint256 houseFee = (msg.value * HOUSE_FEE_PERCENT) / 100;
        uint256 validatorFee = (msg.value * VALIDATOR_FEE_PERCENT) / 100;
        uint256 netAmount = msg.value - houseFee - validatorFee;
        
        // Update treasury and validator rewards
        treasuryBalance += houseFee;
        validatorRewards.distributeFees{value: validatorFee}();
        
        // Create prediction
        predictionId = predictionCounter++;
        predictions[predictionId] = Prediction({
            id: predictionId,
            predictor: msg.sender,
            amount: netAmount,
            predictedPrice: predictedPrice,
            expiryTime: block.timestamp + duration,
            settled: false,
            won: false
        });
        
        userPredictions[msg.sender].push(predictionId);
        
        // Update statistics
        totalVolumeByOracle[oracleId] += msg.value;
        userTotalBets[msg.sender] += msg.value;
        totalPredictions++;
        totalVolume += msg.value;
        
        emit PredictionPlaced(
            predictionId,
            msg.sender,
            netAmount,
            predictedPrice,
            block.timestamp + duration
        );
        
        emit FeeCollected(houseFee, validatorFee);
        
        return predictionId;
    }
    
    /**
     * @notice Settle a prediction after expiry
     * @param predictionId The prediction to settle
     * @return won True if prediction won
     */
    function settlePrediction(uint256 predictionId) 
        external 
        override
        nonReentrant 
        whenNotPaused 
        returns (bool won) 
    {
        Prediction storage prediction = predictions[predictionId];
        
        require(prediction.amount > 0, "Prediction does not exist");
        require(!prediction.settled, "Already settled");
        require(block.timestamp >= prediction.expiryTime, "Not yet expired");
        
        // Get oracle ID from mapping (simplified - in production, store with prediction)
        uint8 oracleId = 0; // This should be stored with prediction
        
        // Get actual price at expiry
        (int256 actualPrice,,) = oracleAggregator.getLatestPrice(oracleId);
        require(actualPrice > 0, "Oracle unavailable");
        
        // Calculate if prediction won
        int256 priceDifference = actualPrice > prediction.predictedPrice 
            ? actualPrice - prediction.predictedPrice 
            : prediction.predictedPrice - actualPrice;
        
        int256 tolerance = (prediction.predictedPrice * int256(PRICE_TOLERANCE_PERCENT)) / 100;
        won = priceDifference <= tolerance;
        
        // Calculate payout
        uint256 payout = 0;
        if (won) {
            // Winner gets 1.9x their bet (after fees)
            payout = (prediction.amount * 190) / 100;
            
            require(address(this).balance >= payout, "Insufficient contract balance");
            
            prediction.won = true;
            userWinnings[prediction.predictor] += payout;
            totalPayouts += payout;
            
            // Transfer payout
            (bool success,) = payable(prediction.predictor).call{value: payout}("");
            require(success, "Payout transfer failed");
        }
        
        prediction.settled = true;
        
        emit PredictionSettled(predictionId, won, payout);
        
        return won;
    }
    
    /**
     * @notice Get user's prediction history
     * @param user The user address
     * @return predictionIds Array of prediction IDs
     */
    function getUserPredictions(address user) 
        external 
        view 
        returns (uint256[] memory predictionIds) 
    {
        return userPredictions[user];
    }
    
    /**
     * @notice Get prediction details
     * @param predictionId The prediction ID
     * @return prediction Full prediction data
     */
    function getPrediction(uint256 predictionId) 
        external 
        view 
        returns (Prediction memory prediction) 
    {
        return predictions[predictionId];
    }
    
    /**
     * @notice Get user statistics
     * @param user The user address
     * @return totalBets Total amount bet
     * @return totalWins Total winnings
     * @return predictionCount Number of predictions
     */
    function getUserStats(address user) 
        external 
        view 
        returns (uint256 totalBets, uint256 totalWins, uint256 predictionCount) 
    {
        return (
            userTotalBets[user],
            userWinnings[user],
            userPredictions[user].length
        );
    }
    
    /**
     * @notice Get global statistics
     * @return predictions Total predictions placed
     * @return volume Total volume
     * @return payouts Total payouts
     */
    function getGlobalStats() 
        external 
        view 
        returns (uint256 predictions, uint256 volume, uint256 payouts) 
    {
        return (totalPredictions, totalVolume, totalPayouts);
    }
    
    /**
     * @notice Withdraw treasury funds
     * @param to Recipient address
     * @param amount Amount to withdraw
     */
    function withdrawTreasury(address to, uint256 amount) external onlyOwner {
        require(amount <= treasuryBalance, "Insufficient treasury");
        require(to != address(0), "Invalid address");
        
        treasuryBalance -= amount;
        
        (bool success,) = payable(to).call{value: amount}("");
        require(success, "Transfer failed");
        
        emit TreasuryWithdraw(to, amount);
    }
    
    /**
     * @notice Emergency pause
     */
    function pause() external onlyOwner {
        _pause();
    }
    
    /**
     * @notice Unpause
     */
    function unpause() external onlyOwner {
        _unpause();
    }
    
    /**
     * @notice Receive function to accept funds
     */
    receive() external payable {}
}
