"""
Feature Engineering
Creates technical indicators and features for ML models
"""

import pandas as pd
import numpy as np
from ta.trend import SMAIndicator, EMAIndicator, MACD
from ta.momentum import RSIIndicator
from ta.volatility import BollingerBands, AverageTrueRange

class FeatureEngineer:
    def __init__(self):
        """Initialize feature engineer"""
        pass
    
    def add_technical_indicators(self, df, price_column='price'):
        """
        Add technical indicators to price dataframe
        
        Args:
            df: DataFrame with price data
            price_column: Name of price column
            
        Returns:
            DataFrame: Data with technical indicators
        """
        df = df.copy()
        
        # Simple Moving Average
        sma_20 = SMAIndicator(close=df[price_column], window=20)
        df['SMA_20'] = sma_20.sma_indicator()
        
        # Exponential Moving Average
        ema_12 = EMAIndicator(close=df[price_column], window=12)
        df['EMA_12'] = ema_12.ema_indicator()
        
        # RSI
        rsi = RSIIndicator(close=df[price_column], window=14)
        df['RSI_14'] = rsi.rsi()
        
        # MACD
        macd = MACD(close=df[price_column])
        df['MACD'] = macd.macd()
        df['MACD_signal'] = macd.macd_signal()
        df['MACD_diff'] = macd.macd_diff()
        
        # Bollinger Bands
        bollinger = BollingerBands(close=df[price_column], window=20)
        df['BOLLINGER_UPPER'] = bollinger.bollinger_hband()
        df['BOLLINGER_LOWER'] = bollinger.bollinger_lband()
        df['BOLLINGER_MID'] = bollinger.bollinger_mavg()
        
        # ATR (requires high, low, close)
        # For simplicity, use price as proxy
        df['ATR_14'] = df[price_column].rolling(window=14).std()
        
        return df
    
    def add_time_features(self, df, datetime_column='datetime'):
        """Add time-based features"""
        df = df.copy()
        
        if datetime_column not in df.columns:
            return df
        
        df[datetime_column] = pd.to_datetime(df[datetime_column])
        
        df['hour'] = df[datetime_column].dt.hour
        df['day_of_week'] = df[datetime_column].dt.dayofweek
        df['day_of_month'] = df[datetime_column].dt.day
        df['month'] = df[datetime_column].dt.month
        
        # Cyclical encoding
        df['hour_sin'] = np.sin(2 * np.pi * df['hour'] / 24)
        df['hour_cos'] = np.cos(2 * np.pi * df['hour'] / 24)
        df['day_sin'] = np.sin(2 * np.pi * df['day_of_week'] / 7)
        df['day_cos'] = np.cos(2 * np.pi * df['day_of_week'] / 7)
        
        return df
    
    def add_price_changes(self, df, price_column='price'):
        """Add price change features"""
        df = df.copy()
        
        # Returns
        df['return_1'] = df[price_column].pct_change(1)
        df['return_5'] = df[price_column].pct_change(5)
        df['return_15'] = df[price_column].pct_change(15)
        
        # Log returns
        df['log_return'] = np.log(df[price_column] / df[price_column].shift(1))
        
        # Price differences
        df['price_diff_1'] = df[price_column].diff(1)
        df['price_diff_5'] = df[price_column].diff(5)
        
        # Volatility
        df['volatility_10'] = df['return_1'].rolling(window=10).std()
        df['volatility_30'] = df['return_1'].rolling(window=30).std()
        
        return df
    
    def add_lag_features(self, df, price_column='price', lags=[1, 2, 3, 5, 10]):
        """Add lagged price features"""
        df = df.copy()
        
        for lag in lags:
            df[f'price_lag_{lag}'] = df[price_column].shift(lag)
        
        return df
    
    def prepare_sequences(self, df, lookback=60, feature_columns=None):
        """
        Prepare sequences for LSTM model
        
        Args:
            df: DataFrame with features
            lookback: Number of timesteps to look back
            feature_columns: List of feature columns to use
            
        Returns:
            tuple: (X sequences, y targets)
        """
        if feature_columns is None:
            feature_columns = [col for col in df.columns if col not in ['datetime', 'timestamp', 'oracle_id', 'oracle_name']]
        
        # Remove NaN values
        df = df[feature_columns].dropna()
        
        # Normalize data
        from sklearn.preprocessing import StandardScaler
        scaler = StandardScaler()
        scaled_data = scaler.fit_transform(df)
        
        X, y = [], []
        for i in range(lookback, len(scaled_data)):
            X.append(scaled_data[i-lookback:i])
            y.append(scaled_data[i, 0])  # Predict first feature (price)
        
        return np.array(X), np.array(y), scaler
    
    def create_full_feature_set(self, df, price_column='price'):
        """Create complete feature set"""
        df = self.add_technical_indicators(df, price_column)
        df = self.add_time_features(df)
        df = self.add_price_changes(df, price_column)
        df = self.add_lag_features(df, price_column)
        
        return df


if __name__ == '__main__':
    # Test feature engineering
    import sys
    import os
    sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    
    from data.oracle_feeds import OracleCollector
    
    # Collect sample data
    collector = OracleCollector()
    df = collector.collect_historical_data(0, duration_hours=24)
    
    # Engineer features
    engineer = FeatureEngineer()
    df_features = engineer.create_full_feature_set(df)
    
    print(f"Original columns: {len(df.columns)}")
    print(f"Feature columns: {len(df_features.columns)}")
    print(f"\nFeature columns:\n{df_features.columns.tolist()}")
    
    # Prepare sequences
    X, y, scaler = engineer.prepare_sequences(df_features, lookback=60)
    print(f"\nSequence shape: X={X.shape}, y={y.shape}")
