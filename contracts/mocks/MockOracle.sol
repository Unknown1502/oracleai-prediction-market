// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "../interfaces/IQIEOracle.sol";

/**
 * @title MockOracle
 * @notice Mock oracle for testing purposes
 */
contract MockOracle is IQIEOracle {
    int256 private _price;
    uint256 private _timestamp;
    uint8 private _decimals;
    uint256 private _updateFrequency;
    mapping(uint256 => int256) private _historicalPrices;

    constructor(int256 initialPrice, uint8 decimals_) {
        _price = initialPrice;
        _decimals = decimals_;
        _timestamp = block.timestamp;
        _updateFrequency = 60; // 60 seconds
        _historicalPrices[block.timestamp] = initialPrice;
    }

    function setPrice(int256 newPrice) external {
        _price = newPrice;
        _timestamp = block.timestamp;
        _historicalPrices[block.timestamp] = newPrice;
    }

    function getLatestPrice() external view override returns (int256, uint256, uint8) {
        return (_price, _timestamp, _decimals);
    }

    function getPriceAtTimestamp(uint256 timestamp) external view override returns (int256) {
        return _historicalPrices[timestamp];
    }

    function updateFrequency() external view override returns (uint256) {
        return _updateFrequency;
    }
}
