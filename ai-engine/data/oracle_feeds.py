"""
Oracle Data Collector
Fetches price data from QIE oracles and stores for AI training
"""

import json
import time
import pandas as pd
from web3 import Web3
from datetime import datetime, timedelta
import sys
import os

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from config import *

class OracleCollector:
    def __init__(self, rpc_url=QIE_TESTNET_RPC):
        """Initialize oracle collector with Web3 connection"""
        self.w3 = Web3(Web3.HTTPProvider(rpc_url))
        self.demo_mode = DEMO_MODE
        
        if not self.w3.is_connected():
            if not self.demo_mode:
                raise ConnectionError("Failed to connect to QIE network")
            print("Warning: Running in DEMO MODE with simulated data")
        
        # Load Oracle Aggregator ABI (simplified)
        self.oracle_abi = self._load_oracle_abi()
        
        if ORACLE_AGGREGATOR_ADDRESS and not self.demo_mode:
            self.oracle_aggregator = self.w3.eth.contract(
                address=Web3.to_checksum_address(ORACLE_AGGREGATOR_ADDRESS),
                abi=self.oracle_abi
            )
        else:
            self.oracle_aggregator = None
            print("Warning: Oracle Aggregator address not configured - using simulated data")
    
    def _load_oracle_abi(self):
        """Load Oracle Aggregator ABI"""
        # Simplified ABI - in production, load from artifacts
        return [
            {
                "inputs": [{"internalType": "uint8", "name": "oracleId", "type": "uint8"}],
                "name": "getLatestPrice",
                "outputs": [
                    {"internalType": "int256", "name": "price", "type": "int256"},
                    {"internalType": "uint256", "name": "timestamp", "type": "uint256"},
                    {"internalType": "uint8", "name": "decimals", "type": "uint8"}
                ],
                "stateMutability": "view",
                "type": "function"
            },
            {
                "inputs": [],
                "name": "getAllLatestPrices",
                "outputs": [
                    {"internalType": "int256[]", "name": "prices", "type": "int256[]"},
                    {"internalType": "uint256[]", "name": "timestamps", "type": "uint256[]"},
                    {"internalType": "uint8[]", "name": "activeOracles", "type": "uint8[]"}
                ],
                "stateMutability": "view",
                "type": "function"
            }
        ]
    
    def get_single_oracle_price(self, oracle_id):
        """
        Fetch price from a single oracle
        
        Args:
            oracle_id: Oracle identifier (0-6)
            
        Returns:
            dict: Price data with timestamp and decimals
        """
        if not self.oracle_aggregator:
            return self._simulate_price_data(oracle_id)
        
        try:
            price, timestamp, decimals = self.oracle_aggregator.functions.getLatestPrice(
                oracle_id
            ).call()
            
            # Convert to float with decimals
            price_float = price / (10 ** decimals)
            
            return {
                'oracle_id': oracle_id,
                'oracle_name': self._get_oracle_name(oracle_id),
                'price': price_float,
                'timestamp': timestamp,
                'datetime': datetime.fromtimestamp(timestamp),
                'decimals': decimals
            }
        except Exception as e:
            print(f"Error fetching oracle {oracle_id}: {e}")
            return self._simulate_price_data(oracle_id)
    
    def get_all_oracle_prices(self):
        """
        Fetch prices from all oracles
        
        Returns:
            list: List of price data for all oracles
        """
        if not self.oracle_aggregator:
            return [self._simulate_price_data(i) for i in range(7)]
        
        try:
            prices, timestamps, active_oracles = self.oracle_aggregator.functions.getAllLatestPrices().call()
            
            result = []
            for i, oracle_id in enumerate(active_oracles):
                result.append({
                    'oracle_id': int(oracle_id),
                    'oracle_name': self._get_oracle_name(oracle_id),
                    'price': float(prices[i]) / (10 ** 8),  # Assuming 8 decimals
                    'timestamp': timestamps[i],
                    'datetime': datetime.fromtimestamp(timestamps[i])
                })
            
            return result
        except Exception as e:
            print(f"Error fetching all oracles: {e}")
            return [self._simulate_price_data(i) for i in range(7)]
    
    def collect_historical_data(self, oracle_id, duration_hours=24):
        """
        Collect historical price data
        
        Args:
            oracle_id: Oracle identifier
            duration_hours: Hours of historical data to collect
            
        Returns:
            DataFrame: Historical price data
        """
        # In demo mode or without oracle, generate simulated historical data
        if self.demo_mode or not self.oracle_aggregator:
            return self._generate_historical_data(oracle_id, duration_hours)
        
        # Try to fetch from blockchain, fallback to simulation
        try:
            data = []
            end_time = datetime.now()
            start_time = end_time - timedelta(hours=duration_hours)
            
            current_time = start_time
            while current_time <= end_time:
                price_data = self.get_single_oracle_price(oracle_id)
                price_data['datetime'] = current_time
                data.append(price_data)
                current_time += timedelta(minutes=1)
            
            return pd.DataFrame(data)
        except Exception as e:
            print(f"Error collecting historical data, using simulation: {e}")
            return self._generate_historical_data(oracle_id, duration_hours)
    
    def _generate_historical_data(self, oracle_id, duration_hours=24):
        """Generate simulated historical data for demo mode"""
        base_price = self._get_base_price(oracle_id)
        num_points = duration_hours * 60  # One point per minute
        
        end_time = datetime.now()
        start_time = end_time - timedelta(hours=duration_hours)
        
        timestamps = pd.date_range(start=start_time, end=end_time, periods=num_points)
        
        # Generate random walk with trend
        import numpy as np
        returns = np.random.randn(num_points) * 0.002  # 0.2% volatility per minute
        trend = np.linspace(0, 0.02, num_points)  # Slight upward trend
        prices = base_price * np.exp(np.cumsum(returns) + trend)
        
        data = []
        for i, (ts, price) in enumerate(zip(timestamps, prices)):
            data.append({
                'oracle_id': oracle_id,
                'oracle_name': self._get_oracle_name(oracle_id),
                'price': float(price),
                'timestamp': int(ts.timestamp()),
                'datetime': ts,
                'decimals': 8
            })
        
        return pd.DataFrame(data)
        df = pd.DataFrame(data)
        return df
    
    def save_to_csv(self, data, filename):
        """Save collected data to CSV"""
        os.makedirs('data', exist_ok=True)
        filepath = os.path.join('data', filename)
        
        if isinstance(data, pd.DataFrame):
            data.to_csv(filepath, index=False)
        else:
            df = pd.DataFrame(data)
            df.to_csv(filepath, index=False)
        
        print(f"Data saved to {filepath}")
    
    def _get_oracle_name(self, oracle_id):
        """Get oracle name from ID"""
        oracle_names = {
            0: 'BTC_USD',
            1: 'ETH_USD',
            2: 'EUR_USD',
            3: 'GBP_USD',
            4: 'GOLD_USD',
            5: 'OIL_USD',
            6: 'QIE_USD'
        }
        return oracle_names.get(oracle_id, f'ORACLE_{oracle_id}')
    
    def _get_base_price(self, oracle_id):
        """Get base price for an oracle"""
        base_prices = {
            0: 45000,  # BTC
            1: 2500,   # ETH
            2: 1.08,   # EUR
            3: 1.25,   # GBP
            4: 2000,   # GOLD
            5: 75,     # OIL
            6: 0.05    # QIE
        }
        return base_prices.get(oracle_id, 100)
    
    def _simulate_price_data(self, oracle_id):
        """Simulate price data for testing"""
        import random
        
        base_price = self._get_base_price(oracle_id)
        price = base_price * (1 + random.uniform(-0.02, 0.02))
        
        return {
            'oracle_id': oracle_id,
            'oracle_name': self._get_oracle_name(oracle_id),
            'price': price,
            'timestamp': int(time.time()),
            'datetime': datetime.now(),
            'decimals': 8
        }


if __name__ == '__main__':
    # Test the collector
    collector = OracleCollector()
    
    print("Fetching all oracle prices...")
    all_prices = collector.get_all_oracle_prices()
    
    for price_data in all_prices:
        print(f"{price_data['oracle_name']}: ${price_data['price']:.2f}")
    
    print("\nCollecting historical data for BTC...")
    historical = collector.collect_historical_data(0, duration_hours=1)
    print(f"Collected {len(historical)} data points")
    
    collector.save_to_csv(historical, 'btc_historical.csv')
