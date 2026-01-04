"""
Quick Training with Collected Oracle Data
Trains model using data collected from QIE oracles
"""

import sys
import os
import pandas as pd
import glob

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from models.price_predictor import PricePredictionModel
from data.feature_engineering import FeatureEngineer
from sklearn.model_selection import train_test_split

def load_collected_data(oracle_id, data_dir='data/collected'):
    """Load collected oracle data"""
    filename = f"{data_dir}/oracle_{oracle_id}_data.csv"
    
    if not os.path.exists(filename):
        raise FileNotFoundError(f"No data file found for oracle {oracle_id}")
    
    df = pd.read_csv(filename)
    print(f"Loaded {len(df)} data points for oracle {oracle_id}")
    
    # Ensure datetime column
    if 'datetime' not in df.columns and 'collection_time' in df.columns:
        df['datetime'] = pd.to_datetime(df['collection_time'])
    elif 'datetime' not in df.columns and 'timestamp' in df.columns:
        df['datetime'] = pd.to_datetime(df['timestamp'], unit='s')
    
    return df

def check_data_quality(df):
    """Check if data is sufficient for training"""
    min_points = 500
    
    if len(df) < min_points:
        print(f"WARNING: Only {len(df)} data points available")
        print(f"Minimum recommended: {min_points}")
        print("Consider collecting more data or using simulated/public data")
        return False
    
    # Check for gaps
    df_sorted = df.sort_values('datetime')
    time_diffs = df_sorted['datetime'].diff()
    max_gap = time_diffs.max()
    
    if max_gap > pd.Timedelta(minutes=10):
        print(f"WARNING: Large data gaps detected (max: {max_gap})")
        print("This may affect prediction accuracy")
    
    print(f"Data quality check: PASSED")
    print(f"  - Total points: {len(df)}")
    print(f"  - Time range: {df['datetime'].min()} to {df['datetime'].max()}")
    print(f"  - Duration: {(df['datetime'].max() - df['datetime'].min())}")
    
    return True

def train_with_collected_data(oracle_id=0):
    """Train model with collected oracle data"""
    print("=" * 60)
    print("TRAINING WITH COLLECTED ORACLE DATA")
    print("=" * 60)
    print()
    
    # Load data
    print(f"Loading data for oracle {oracle_id}...")
    df = load_collected_data(oracle_id)
    
    # Check quality
    if not check_data_quality(df):
        response = input("\nData may be insufficient. Continue anyway? (y/n): ")
        if response.lower() != 'y':
            print("Aborting training. Collect more data first.")
            return
    
    print("\nEngineering features...")
    engineer = FeatureEngineer()
    df_features = engineer.create_full_feature_set(df)
    
    print("Preparing sequences...")
    X, y, scaler = engineer.prepare_sequences(df_features, lookback=60)
    
    if len(X) < 100:
        print(f"\nERROR: Only {len(X)} sequences available after preparation")
        print("Need at least 100 sequences for training")
        print("Collect more data (minimum 24 hours recommended)")
        return
    
    print(f"Prepared {len(X)} sequences")
    
    # Split data
    print("\nSplitting data...")
    X_train, X_temp, y_train, y_temp = train_test_split(X, y, test_size=0.3, random_state=42)
    X_val, X_test, y_val, y_test = train_test_split(X_temp, y_temp, test_size=0.5, random_state=42)
    
    print(f"  Training: {len(X_train)} samples")
    print(f"  Validation: {len(X_val)} samples")
    print(f"  Test: {len(X_test)} samples")
    
    # Train model
    print("\nTraining LSTM model...")
    model = PricePredictionModel()
    model.scaler = scaler
    
    history = model.train(X_train, y_train, X_val, y_val)
    
    # Evaluate
    print("\nEvaluating model...")
    metrics = model.evaluate(X_test, y_test)
    
    print("\n" + "=" * 60)
    print("MODEL PERFORMANCE")
    print("=" * 60)
    for metric, value in metrics.items():
        print(f"{metric.upper()}: {value:.4f}")
    print("=" * 60)
    
    # Save model
    print("\nSaving model...")
    model.save()
    
    print("\nTraining complete!")
    print("Model ready for predictions in API")
    
    return model, metrics

def list_available_data():
    """List all collected data files"""
    data_dir = 'data/collected'
    
    if not os.path.exists(data_dir):
        print(f"No collected data found in {data_dir}")
        return
    
    files = glob.glob(f"{data_dir}/oracle_*_data.csv")
    
    if not files:
        print(f"No oracle data files found in {data_dir}")
        return
    
    print("\nAvailable Oracle Data:")
    print("-" * 60)
    
    for file in sorted(files):
        df = pd.read_csv(file)
        oracle_id = file.split('oracle_')[1].split('_')[0]
        size = os.path.getsize(file) / 1024
        
        if 'datetime' in df.columns:
            time_range = f"{df['datetime'].min()} to {df['datetime'].max()}"
        else:
            time_range = "Unknown"
        
        print(f"Oracle {oracle_id}: {len(df)} points, {size:.1f} KB")
        print(f"  Time range: {time_range}")
    
    print("-" * 60)

def main():
    import argparse
    
    parser = argparse.ArgumentParser(description='Train model with collected data')
    parser.add_argument('--oracle', type=int, default=0,
                       help='Oracle ID to train on (default: 0 = BTC)')
    parser.add_argument('--list', action='store_true',
                       help='List available collected data')
    
    args = parser.parse_args()
    
    if args.list:
        list_available_data()
    else:
        train_with_collected_data(args.oracle)

if __name__ == '__main__':
    main()
