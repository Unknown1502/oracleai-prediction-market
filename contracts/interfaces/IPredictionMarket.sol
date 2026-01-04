// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title IPredictionMarket
 * @notice Interface for prediction market functionality
 */
interface IPredictionMarket {
    struct Prediction {
        uint256 id;
        address predictor;
        uint256 amount;
        int256 predictedPrice;
        uint256 expiryTime;
        bool settled;
        bool won;
    }

    event PredictionPlaced(
        uint256 indexed predictionId,
        address indexed predictor,
        uint256 amount,
        int256 predictedPrice,
        uint256 expiryTime
    );

    event PredictionSettled(
        uint256 indexed predictionId,
        bool won,
        uint256 payout
    );

    function placePrediction(
        uint8 oracleId,
        int256 predictedPrice,
        uint256 durationMinutes
    ) external payable returns (uint256 predictionId);

    function settlePrediction(uint256 predictionId) external returns (bool);
}
