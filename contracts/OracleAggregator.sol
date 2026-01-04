// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "./interfaces/IQIEOracle.sol";

/**
 * @title OracleAggregator
 * @notice Aggregates price data from multiple QIE oracles
 * @dev Provides unified interface for accessing all 7 QIE oracle feeds
 */
contract OracleAggregator is Ownable, ReentrancyGuard, Pausable {
    
    // Oracle registry mapping oracle ID to oracle contract
    mapping(uint8 => address) public oracles;
    
    // Oracle metadata
    mapping(uint8 => string) public oracleNames;
    mapping(uint8 => bool) public isOracleActive;
    
    // Price cache for gas optimization
    struct PriceData {
        int256 price;
        uint256 timestamp;
        uint8 decimals;
    }
    mapping(uint8 => PriceData) public cachedPrices;
    
    // Constants
    uint8 public constant TOTAL_ORACLES = 7;
    uint256 public constant CACHE_DURATION = 60; // 60 seconds cache
    
    // Events
    event OracleRegistered(uint8 indexed oracleId, address indexed oracleAddress, string name);
    event OracleUpdated(uint8 indexed oracleId, address indexed newAddress);
    event OracleDeactivated(uint8 indexed oracleId);
    event PriceCacheUpdated(uint8 indexed oracleId, int256 price, uint256 timestamp);
    
    constructor() Ownable(msg.sender) {
        // Oracle IDs:
        // 0: BTC/USD
        // 1: ETH/USD
        // 2: EUR/USD
        // 3: GBP/USD
        // 4: GOLD/USD
        // 5: OIL/USD
        // 6: QIE/USD
        
        oracleNames[0] = "BTC/USD";
        oracleNames[1] = "ETH/USD";
        oracleNames[2] = "EUR/USD";
        oracleNames[3] = "GBP/USD";
        oracleNames[4] = "GOLD/USD";
        oracleNames[5] = "OIL/USD";
        oracleNames[6] = "QIE/USD";
    }
    
    /**
     * @notice Register or update an oracle address
     * @param oracleId The oracle identifier (0-6)
     * @param oracleAddress The address of the oracle contract
     */
    function registerOracle(uint8 oracleId, address oracleAddress) external onlyOwner {
        require(oracleId < TOTAL_ORACLES, "Invalid oracle ID");
        require(oracleAddress != address(0), "Invalid oracle address");
        
        bool isNewOracle = oracles[oracleId] == address(0);
        oracles[oracleId] = oracleAddress;
        isOracleActive[oracleId] = true;
        
        if (isNewOracle) {
            emit OracleRegistered(oracleId, oracleAddress, oracleNames[oracleId]);
        } else {
            emit OracleUpdated(oracleId, oracleAddress);
        }
    }
    
    /**
     * @notice Deactivate an oracle
     * @param oracleId The oracle to deactivate
     */
    function deactivateOracle(uint8 oracleId) external onlyOwner {
        require(oracleId < TOTAL_ORACLES, "Invalid oracle ID");
        isOracleActive[oracleId] = false;
        emit OracleDeactivated(oracleId);
    }
    
    /**
     * @notice Get latest price from a specific oracle
     * @param oracleId The oracle identifier
     * @return price The latest price
     * @return timestamp The timestamp of the price
     * @return decimals The number of decimals
     */
    function getLatestPrice(uint8 oracleId) 
        external 
        view 
        returns (int256 price, uint256 timestamp, uint8 decimals) 
    {
        require(oracleId < TOTAL_ORACLES, "Invalid oracle ID");
        require(isOracleActive[oracleId], "Oracle inactive");
        require(oracles[oracleId] != address(0), "Oracle not registered");
        
        // Check cache first
        PriceData memory cached = cachedPrices[oracleId];
        if (block.timestamp - cached.timestamp < CACHE_DURATION) {
            return (cached.price, cached.timestamp, cached.decimals);
        }
        
        // Fetch from oracle
        IQIEOracle oracle = IQIEOracle(oracles[oracleId]);
        return oracle.getLatestPrice();
    }
    
    /**
     * @notice Update price cache for an oracle
     * @param oracleId The oracle to update
     */
    function updatePriceCache(uint8 oracleId) external nonReentrant whenNotPaused {
        require(oracleId < TOTAL_ORACLES, "Invalid oracle ID");
        require(isOracleActive[oracleId], "Oracle inactive");
        require(oracles[oracleId] != address(0), "Oracle not registered");
        
        IQIEOracle oracle = IQIEOracle(oracles[oracleId]);
        (int256 price, uint256 timestamp, uint8 decimals) = oracle.getLatestPrice();
        
        cachedPrices[oracleId] = PriceData({
            price: price,
            timestamp: timestamp,
            decimals: decimals
        });
        
        emit PriceCacheUpdated(oracleId, price, timestamp);
    }
    
    /**
     * @notice Get latest prices from all active oracles
     * @return prices Array of latest prices
     * @return timestamps Array of timestamps
     * @return activeOracles Array of active oracle IDs
     */
    function getAllLatestPrices() 
        external 
        view 
        returns (
            int256[] memory prices,
            uint256[] memory timestamps,
            uint8[] memory activeOracles
        ) 
    {
        uint8 activeCount = 0;
        for (uint8 i = 0; i < TOTAL_ORACLES; i++) {
            if (isOracleActive[i] && oracles[i] != address(0)) {
                activeCount++;
            }
        }
        
        prices = new int256[](activeCount);
        timestamps = new uint256[](activeCount);
        activeOracles = new uint8[](activeCount);
        
        uint8 index = 0;
        for (uint8 i = 0; i < TOTAL_ORACLES; i++) {
            if (isOracleActive[i] && oracles[i] != address(0)) {
                IQIEOracle oracle = IQIEOracle(oracles[i]);
                (int256 price, uint256 timestamp,) = oracle.getLatestPrice();
                prices[index] = price;
                timestamps[index] = timestamp;
                activeOracles[index] = i;
                index++;
            }
        }
        
        return (prices, timestamps, activeOracles);
    }
    
    /**
     * @notice Get oracle name by ID
     * @param oracleId The oracle identifier
     * @return name The oracle name
     */
    function getOracleName(uint8 oracleId) external view returns (string memory) {
        require(oracleId < TOTAL_ORACLES, "Invalid oracle ID");
        return oracleNames[oracleId];
    }
    
    /**
     * @notice Check if oracle is healthy (recent update)
     * @param oracleId The oracle identifier
     * @param maxAge Maximum acceptable age in seconds
     * @return healthy True if oracle data is recent
     */
    function isOracleHealthy(uint8 oracleId, uint256 maxAge) 
        external 
        view 
        returns (bool healthy) 
    {
        if (!isOracleActive[oracleId] || oracles[oracleId] == address(0)) {
            return false;
        }
        
        IQIEOracle oracle = IQIEOracle(oracles[oracleId]);
        (, uint256 timestamp,) = oracle.getLatestPrice();
        
        return block.timestamp - timestamp <= maxAge;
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
}
