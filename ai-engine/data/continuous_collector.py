"""
Continuous Oracle Data Collector
Collects price data from QIE oracles over time
"""

import sys
import os
import time
import pandas as pd
from datetime import datetime
import signal

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from data.oracle_feeds import OracleCollector
from config import DATA_COLLECTION_INTERVAL

class ContinuousCollector:
    def __init__(self, oracle_ids=None):
        """
        Initialize continuous collector
        
        Args:
            oracle_ids: List of oracle IDs to collect (default: all 7)
        """
        self.collector = OracleCollector()
        self.oracle_ids = oracle_ids or list(range(7))
        self.running = True
        self.data_dir = 'data/collected'
        
        # Create data directory
        os.makedirs(self.data_dir, exist_ok=True)
        
        # Setup signal handler for graceful shutdown
        signal.signal(signal.SIGINT, self.signal_handler)
    
    def signal_handler(self, sig, frame):
        """Handle Ctrl+C gracefully"""
        print("\n\nStopping data collection...")
        self.running = False
    
    def collect_single_round(self):
        """Collect one round of data from all oracles"""
        timestamp = datetime.now()
        all_data = []
        
        for oracle_id in self.oracle_ids:
            try:
                data = self.collector.get_single_oracle_price(oracle_id)
                data['collection_time'] = timestamp
                all_data.append(data)
                print(f"[{timestamp.strftime('%H:%M:%S')}] {data['oracle_name']}: ${data['price']:.2f}")
            except Exception as e:
                print(f"Error collecting oracle {oracle_id}: {e}")
        
        return all_data
    
    def save_data(self, data, oracle_id):
        """Append data to CSV file"""
        filename = f"{self.data_dir}/oracle_{oracle_id}_data.csv"
        df = pd.DataFrame([data])
        
        if os.path.exists(filename):
            df.to_csv(filename, mode='a', header=False, index=False)
        else:
            df.to_csv(filename, index=False)
    
    def run(self, duration_hours=None):
        """
        Run continuous collection
        
        Args:
            duration_hours: How long to run (None = indefinitely)
        """
        print("=" * 60)
        print("QIE ORACLE CONTINUOUS DATA COLLECTOR")
        print("=" * 60)
        print(f"Collecting from {len(self.oracle_ids)} oracles")
        print(f"Interval: {DATA_COLLECTION_INTERVAL} seconds")
        if duration_hours:
            print(f"Duration: {duration_hours} hours")
        else:
            print("Duration: Until stopped (Ctrl+C)")
        print(f"Data directory: {self.data_dir}")
        print("=" * 60)
        print()
        
        start_time = datetime.now()
        collection_count = 0
        
        try:
            while self.running:
                # Collect data
                round_data = self.collect_single_round()
                
                # Save each oracle's data
                for data in round_data:
                    self.save_data(data, data['oracle_id'])
                
                collection_count += 1
                
                # Check if duration reached
                if duration_hours:
                    elapsed = (datetime.now() - start_time).total_seconds() / 3600
                    if elapsed >= duration_hours:
                        print(f"\nReached {duration_hours} hour target. Stopping...")
                        break
                
                # Wait for next collection
                print(f"Collections: {collection_count} | Next in {DATA_COLLECTION_INTERVAL}s...\n")
                time.sleep(DATA_COLLECTION_INTERVAL)
        
        except Exception as e:
            print(f"\nError during collection: {e}")
        
        finally:
            self.print_summary(collection_count, start_time)
    
    def print_summary(self, collection_count, start_time):
        """Print collection summary"""
        elapsed = datetime.now() - start_time
        hours = elapsed.total_seconds() / 3600
        
        print("\n" + "=" * 60)
        print("COLLECTION SUMMARY")
        print("=" * 60)
        print(f"Total collections: {collection_count}")
        print(f"Duration: {hours:.2f} hours")
        print(f"Data points per oracle: {collection_count}")
        print(f"Data saved to: {self.data_dir}/")
        
        # Show file sizes
        print("\nCollected Files:")
        for oracle_id in self.oracle_ids:
            filename = f"{self.data_dir}/oracle_{oracle_id}_data.csv"
            if os.path.exists(filename):
                df = pd.read_csv(filename)
                size = os.path.getsize(filename) / 1024  # KB
                print(f"  Oracle {oracle_id}: {len(df)} rows, {size:.1f} KB")
        
        print("=" * 60)
        print("\nNext step: Train model with collected data")
        print("Run: python models/price_predictor.py --use-collected-data")
        print()


def main():
    import argparse
    
    parser = argparse.ArgumentParser(description='Collect oracle data continuously')
    parser.add_argument('--hours', type=float, default=None,
                       help='Duration in hours (default: run until stopped)')
    parser.add_argument('--oracles', type=int, nargs='+', default=None,
                       help='Oracle IDs to collect (default: all)')
    
    args = parser.parse_args()
    
    collector = ContinuousCollector(oracle_ids=args.oracles)
    collector.run(duration_hours=args.hours)


if __name__ == '__main__':
    main()
