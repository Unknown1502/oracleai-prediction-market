// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "./interfaces/IQIEDEXFactory.sol";

/**
 * @title QIEDEXIntegration
 * @notice Integration layer for QIEDEX token factory
 * @dev Allows prediction market to create tokens for prediction pools
 */
contract QIEDEXIntegration is Ownable {
    
    IQIEDEXFactory public qiedexFactory;
    
    // Token registry
    struct PredictionToken {
        address tokenAddress;
        string name;
        string symbol;
        uint256 totalSupply;
        uint8 oracleId;
        uint256 createdAt;
        address creator;
    }
    
    mapping(uint256 => PredictionToken) public predictionTokens;
    mapping(address => uint256[]) public userCreatedTokens;
    uint256 public tokenCounter;
    
    // Events
    event TokenCreated(
        uint256 indexed tokenId,
        address indexed tokenAddress,
        string name,
        string symbol,
        address creator
    );
    
    event LiquidityAdded(
        address indexed token,
        uint256 tokenAmount,
        uint256 qieAmount
    );
    
    constructor(address _qiedexFactory) Ownable(msg.sender) {
        require(_qiedexFactory != address(0), "Invalid factory address");
        qiedexFactory = IQIEDEXFactory(_qiedexFactory);
    }
    
    /**
     * @notice Create a new prediction token on QIEDEX
     * @param name Token name
     * @param symbol Token symbol
     * @param totalSupply Initial supply
     * @param oracleId Associated oracle
     * @return tokenId The token ID
     * @return tokenAddress The created token address
     */
    function createPredictionToken(
        string memory name,
        string memory symbol,
        uint256 totalSupply,
        uint8 oracleId
    ) external returns (uint256 tokenId, address tokenAddress) {
        require(bytes(name).length > 0, "Invalid name");
        require(bytes(symbol).length > 0, "Invalid symbol");
        require(totalSupply > 0, "Invalid supply");
        
        // Create token via QIEDEX factory
        tokenAddress = qiedexFactory.createToken(
            name,
            symbol,
            totalSupply,
            msg.sender
        );
        
        require(tokenAddress != address(0), "Token creation failed");
        
        // Register token
        tokenId = tokenCounter++;
        predictionTokens[tokenId] = PredictionToken({
            tokenAddress: tokenAddress,
            name: name,
            symbol: symbol,
            totalSupply: totalSupply,
            oracleId: oracleId,
            createdAt: block.timestamp,
            creator: msg.sender
        });
        
        userCreatedTokens[msg.sender].push(tokenId);
        
        emit TokenCreated(tokenId, tokenAddress, name, symbol, msg.sender);
        
        return (tokenId, tokenAddress);
    }
    
    /**
     * @notice Add liquidity for a prediction token
     * @param tokenId The token ID
     * @param tokenAmount Amount of tokens
     * @param qieAmount Amount of QIE
     * @return liquidity LP tokens received
     */
    function addLiquidity(
        uint256 tokenId,
        uint256 tokenAmount,
        uint256 qieAmount
    ) external payable returns (uint256 liquidity) {
        require(tokenId < tokenCounter, "Invalid token ID");
        require(msg.value == qieAmount, "Incorrect QIE amount");
        
        PredictionToken memory token = predictionTokens[tokenId];
        
        // Approve factory to spend tokens
        ERC20(token.tokenAddress).approve(address(qiedexFactory), tokenAmount);
        
        // Add liquidity via QIEDEX
        liquidity = qiedexFactory.addLiquidity(
            token.tokenAddress,
            tokenAmount,
            qieAmount
        );
        
        emit LiquidityAdded(token.tokenAddress, tokenAmount, qieAmount);
        
        return liquidity;
    }
    
    /**
     * @notice Get token details
     * @param tokenId The token ID
     * @return token Full token information
     */
    function getTokenInfo(uint256 tokenId) 
        external 
        view 
        returns (PredictionToken memory token) 
    {
        require(tokenId < tokenCounter, "Invalid token ID");
        return predictionTokens[tokenId];
    }
    
    /**
     * @notice Get user's created tokens
     * @param user The user address
     * @return tokenIds Array of token IDs
     */
    function getUserTokens(address user) 
        external 
        view 
        returns (uint256[] memory tokenIds) 
    {
        return userCreatedTokens[user];
    }
    
    /**
     * @notice Update QIEDEX factory address
     * @param newFactory New factory address
     */
    function updateFactory(address newFactory) external onlyOwner {
        require(newFactory != address(0), "Invalid factory");
        qiedexFactory = IQIEDEXFactory(newFactory);
    }
}
