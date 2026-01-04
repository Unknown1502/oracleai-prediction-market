// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title IQIEOracle
 * @notice Interface for QIE Oracle price feeds
 * @dev All QIE oracles implement this standard interface
 */
interface IQIEOracle {
    /**
     * @notice Returns the latest price data from the oracle
     * @return price The latest price (scaled by decimals)
     * @return timestamp The timestamp of the price update
     * @return decimals The number of decimals in the price
     */
    function getLatestPrice() external view returns (
        int256 price,
        uint256 timestamp,
        uint8 decimals
    );

    /**
     * @notice Returns historical price at specific timestamp
     * @param timestamp The timestamp to query
     * @return price The price at the given timestamp
     */
    function getPriceAtTimestamp(uint256 timestamp) external view returns (int256 price);

    /**
     * @notice Returns the oracle's update frequency
     * @return frequency Update frequency in seconds
     */
    function updateFrequency() external view returns (uint256 frequency);
}
