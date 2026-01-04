"""
Quick Training Script using Public API Data
Trains model in 15 minutes using real cryptocurrency data
"""

import sys
import os
import requests
import pandas as pd
import numpy as np
from datetime import datetime, timedelta

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from models.price_predictor import PricePredictionModel
from data.feature_engineering import FeatureEngineer
from sklearn.model_selection import train_test_split

def fetch_coingecko_data(coin_id='bitcoin', days=30):
    """
    Fetch historical price data from CoinGecko API
    
    Args:
        coin_id: Coin identifier (bitcoin, ethereum, etc.)
        days: Days of historical data
        
    Returns:
        DataFrame with price data
    """
    print(f"Fetching {days} days of {coin_id} data from CoinGecko...")
    
    url = f"https://api.coingecko.com/api/v3/coins/{coin_id}/market_chart"
    params = {
        'vs_currency': 'usd',
        'days': days,
        'interval': 'hourly' if days <= 90 else 'daily'
    }
    
    try:
        response = requests.get(url, params=params, timeout=30)
        response.raise_for_status()
        data = response.json()
        
        # Convert to DataFrame
        df = pd.DataFrame(data['prices'], columns=['timestamp', 'price'])
        df['datetime'] = pd.to_datetime(df['timestamp'], unit='ms')
        df['oracle_id'] = 0 if coin_id == 'bitcoin' else 1
        df['oracle_name'] = 'BTC_USD' if coin_id == 'bitcoin' else 'ETH_USD'
        
        print(f"✓ Fetched {len(df)} data points")
        return df
        
    except requests.exceptions.RequestException as e:
        print(f"✗ Error fetching data: {e}")
        print("Falling back to simulated data...")
        return generate_simulated_data(days)

def fetch_binance_data(symbol='BTCUSDT', interval='1h', limit=720):
    """
    Alternative: Fetch from Binance API
    
    Args:
        symbol: Trading pair symbol
        interval: Candle interval (1m, 5m, 1h, 1d)
        limit: Number of candles (max 1000)
        
    Returns:
        DataFrame with price data
    """
    print(f"Fetching {symbol} data from Binance...")
    
    url = "https://api.binance.com/api/v3/klines"
    params = {
        'symbol': symbol,
        'interval': interval,
        'limit': limit
    }
    
    try:
        response = requests.get(url, params=params, timeout=30)
        response.raise_for_status()
        data = response.json()
        
        # Convert to DataFrame
        df = pd.DataFrame(data, columns=[
            'timestamp', 'open', 'high', 'low', 'close', 
            'volume', 'close_time', 'quote_volume', 
            'trades', 'taker_buy_base', 'taker_buy_quote', 'ignore'
        ])
        
        df['price'] = df['close'].astype(float)
        df['datetime'] = pd.to_datetime(df['timestamp'], unit='ms')
        df['oracle_id'] = 0
        df['oracle_name'] = 'BTC_USD'
        
        print(f"✓ Fetched {len(df)} data points")
        return df[['datetime', 'price', 'oracle_id', 'oracle_name']]
        
    except Exception as e:
        print(f"✗ Error fetching Binance data: {e}")
        return None

def generate_simulated_data(days=30):
    """Generate realistic simulated data as fallback"""
    print("Generating simulated data...")
    
    base_price = 45000
    dates = pd.date_range(end=datetime.now(), periods=days*24, freq='H')
    
    # Random walk with trend and volatility
    returns = np.random.randn(len(dates)) * 0.02  # 2% hourly volatility
    trend = np.linspace(0, 0.1, len(dates))  # Slight upward trend
    prices = base_price * np.exp(np.cumsum(returns) + trend)
    
    df = pd.DataFrame({
        'datetime': dates,
        'price': prices,
        'oracle_id': 0,
        'oracle_name': 'BTC_USD'
    })
    
    print(f"✓ Generated {len(df)} simulated data points")
    return df

def quick_train(source='coingecko', days=30):
    """
    Quick training pipeline
    
    Args:
        source: Data source ('coingecko', 'binance', or 'simulated')
        days: Days of data to fetch
    """
    print("=" * 70)
    print("QUICK TRAINING - AI MODEL FOR ORACLEAI")
    print("=" * 70)
    print()
    
    # Fetch data based on source
    if source == 'coingecko':
        df = fetch_coingecko_data('bitcoin', days=days)
    elif source == 'binance':
        # 720 hourly candles = 30 days
        df = fetch_binance_data('BTCUSDT', interval='1h', limit=min(720, days*24))
        if df is None:
            df = fetch_coingecko_data('bitcoin', days=days)
    else:
        df = generate_simulated_data(days=days)
    
    if df is None or len(df) < 100:
        print("ERROR: Insufficient data. Please check your internet connection.")
        return None
    
    print(f"\nData summary:")
    print(f"  Time range: {df['datetime'].min()} to {df['datetime'].max()}")
    print(f"  Duration: {(df['datetime'].max() - df['datetime'].min()).days} days")
    print(f"  Price range: ${df['price'].min():.2f} - ${df['price'].max():.2f}")
    
    # Engineer features
    print("\n[1/4] Engineering features...")
    engineer = FeatureEngineer()
    df_features = engineer.create_full_feature_set(df, price_column='price')
    print(f"✓ Created {len(df_features.columns)} features")
    
    # Prepare sequences
    print("\n[2/4] Preparing LSTM sequences...")
    X, y, scaler = engineer.prepare_sequences(df_features, lookback=60)
    print(f"✓ Prepared {len(X)} sequences")
    
    if len(X) < 100:
        print(f"\nERROR: Only {len(X)} sequences available")
        print("Need at least 100. Try increasing days or using simulated data.")
        return None
    
    # Split data
    print("\n[3/4] Splitting data...")
    X_train, X_temp, y_train, y_temp = train_test_split(
        X, y, test_size=0.3, random_state=42
    )
    X_val, X_test, y_val, y_test = train_test_split(
        X_temp, y_temp, test_size=0.5, random_state=42
    )
    
    print(f"  Training set: {len(X_train)} samples")
    print(f"  Validation set: {len(X_val)} samples")
    print(f"  Test set: {len(X_test)} samples")
    
    # Train model
    print("\n[4/4] Training LSTM model...")
    print("This will take 10-15 minutes...")
    print()
    
    model = PricePredictionModel()
    model.scaler = scaler
    
    history = model.train(X_train, y_train, X_val, y_val)
    
    # Evaluate
    print("\nEvaluating model on test set...")
    metrics = model.evaluate(X_test, y_test)
    
    # Print results
    print("\n" + "=" * 70)
    print("TRAINING COMPLETE - MODEL PERFORMANCE")
    print("=" * 70)
    print(f"Loss (MSE):        {metrics['loss']:.6f}")
    print(f"MAE:               {metrics['mae']:.6f}")
    print(f"MAPE:              {metrics['mape']:.2f}%")
    print(f"RMSE:              {metrics['rmse']:.6f}")
    print(f"R² Score:          {metrics['r2_score']:.4f}")
    print("=" * 70)
    
    # Accuracy interpretation
    if metrics['r2_score'] > 0.8:
        print("✓ Excellent accuracy - Model is ready for production")
    elif metrics['r2_score'] > 0.6:
        print("✓ Good accuracy - Model is ready for demo")
    else:
        print("⚠ Moderate accuracy - Consider training with more data")
    
    # Save model
    print("\nSaving model and scaler...")
    model.save()
    print("✓ Model saved successfully")
    
    print("\n" + "=" * 70)
    print("NEXT STEPS")
    print("=" * 70)
    print("1. Start the prediction API:")
    print("   python api/prediction_api.py")
    print()
    print("2. Start the frontend:")
    print("   cd ../frontend && npm run dev")
    print()
    print("3. Test predictions at: http://localhost:3000")
    print("=" * 70)
    
    return model, metrics, df

def main():
    import argparse
    
    parser = argparse.ArgumentParser(description='Quick train AI model')
    parser.add_argument('--source', choices=['coingecko', 'binance', 'simulated'],
                       default='coingecko', help='Data source')
    parser.add_argument('--days', type=int, default=30,
                       help='Days of historical data')
    
    args = parser.parse_args()
    
    try:
        result = quick_train(source=args.source, days=args.days)
        if result:
            print("\n✓ Training successful!")
        else:
            print("\n✗ Training failed")
            sys.exit(1)
    except KeyboardInterrupt:
        print("\n\nTraining interrupted by user")
        sys.exit(1)
    except Exception as e:
        print(f"\n✗ Error during training: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

if __name__ == '__main__':
    main()
