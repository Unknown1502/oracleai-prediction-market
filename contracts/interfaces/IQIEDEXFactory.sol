// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title IQIEDEXFactory
 * @notice Interface for QIEDEX token factory
 */
interface IQIEDEXFactory {
    /**
     * @notice Creates a new token on QIEDEX
     * @param name Token name
     * @param symbol Token symbol
     * @param totalSupply Initial supply
     * @param creator Address of token creator
     * @return tokenAddress Address of created token
     */
    function createToken(
        string memory name,
        string memory symbol,
        uint256 totalSupply,
        address creator
    ) external returns (address tokenAddress);

    /**
     * @notice Adds liquidity to a token pair
     * @param token The token address
     * @param amountToken Amount of tokens
     * @param amountQIE Amount of QIE
     * @return liquidity LP tokens minted
     */
    function addLiquidity(
        address token,
        uint256 amountToken,
        uint256 amountQIE
    ) external returns (uint256 liquidity);
}
