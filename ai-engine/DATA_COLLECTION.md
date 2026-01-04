# Data Collection Guide for QIE Oracle Data

## Overview

This guide covers collecting real-time data from QIE blockchain oracles.

## Prerequisites

- QIE testnet/mainnet access
- Oracles deployed and active
- Python environment set up

## Quick Start

### 1. Start Data Collection

#### Collect from all oracles (recommended for overnight):
```bash
cd ai-engine
python data/continuous_collector.py
```

This runs until you stop it (Ctrl+C).

#### Collect for specific duration:
```bash
# Collect for 24 hours
python data/continuous_collector.py --hours 24

# Collect for 6 hours
python data/continuous_collector.py --hours 6
```

#### Collect from specific oracles only:
```bash
# Only BTC and ETH (oracles 0 and 1)
python data/continuous_collector.py --oracles 0 1

# Only QIE price (oracle 6)
python data/continuous_collector.py --oracles 6
```

### 2. Monitor Collection

The script displays real-time updates:
```
[10:30:15] BTC_USD: $45123.45
[10:30:15] ETH_USD: $2534.67
[10:30:15] EUR_USD: $1.08
Collections: 150 | Next in 60s...
```

Data is saved to `ai-engine/data/collected/`

### 3. Check Collected Data

```bash
python train_with_collected.py --list
```

Output:
```
Available Oracle Data:
------------------------------------------------------------
Oracle 0: 1440 points, 256.4 KB
  Time range: 2025-12-29 10:00:00 to 2025-12-30 10:00:00
Oracle 1: 1440 points, 248.2 KB
  Time range: 2025-12-29 10:00:00 to 2025-12-30 10:00:00
------------------------------------------------------------
```

### 4. Train Model with Collected Data

```bash
# Train on BTC data (oracle 0)
python train_with_collected.py --oracle 0

# Train on ETH data (oracle 1)
python train_with_collected.py --oracle 1
```

## Data Requirements

### Minimum (for demo):
- **500 data points** = ~8 hours at 1-minute intervals
- **1 oracle** (just BTC is enough)
- Can train basic model

### Recommended (for accuracy):
- **1,440 data points** = 24 hours
- **2-3 oracles** (BTC, ETH, QIE)
- Better predictions

### Optimal (if time permits):
- **10,080 data points** = 7 days
- **All 7 oracles**
- Best accuracy

## Collection Schedule

### For Hackathon (5 days left):

**Option A: Overnight Collection**
```bash
# Start before bed (10 PM)
python data/continuous_collector.py --hours 10

# Next morning: 600 data points
# Train immediately
```

**Option B: Background Collection**
```bash
# Start now, let run in background
nohup python data/continuous_collector.py > collector.log 2>&1 &

# Check progress anytime:
tail -f collector.log
```

**Option C: Multiple Short Sessions**
```bash
# Session 1: 3 hours
python data/continuous_collector.py --hours 3

# Session 2: 3 hours (later)
python data/continuous_collector.py --hours 3

# Data accumulates in same files
```

## Troubleshooting

### No Data Collected

**Problem**: Script runs but shows errors
```
Error collecting oracle 0: Oracle unavailable
```

**Solutions**:
1. Check if oracles are deployed:
   ```bash
   # Check .env file
   cat ../.env | grep ORACLE
   ```

2. Verify contract addresses are correct

3. Ensure QIE testnet RPC is accessible:
   ```bash
   curl https://testnet-rpc.qie.digital
   ```

### Oracles Not Live Yet

**If oracles aren't deployed on testnet**, use alternatives:

**Option 1**: Use simulated data (built-in)
```bash
python models/price_predictor.py  # Uses simulation automatically
```

**Option 2**: Fetch from public APIs
```bash
python quick_train.py  # Uses CoinGecko API
```

### Insufficient Data

**Problem**: 
```
WARNING: Only 150 data points available
Minimum recommended: 500
```

**Solutions**:
1. Continue collecting (wait longer)
2. Reduce lookback period in config:
   ```python
   # config.py
   LOOKBACK_PERIOD = 30  # Instead of 60
   ```
3. Use public data source instead

### Collection Stops Unexpectedly

**Problem**: Script exits after 30 minutes

**Causes**:
- Network connection lost
- RPC endpoint rate limited
- Computer went to sleep

**Solution**: Run in background with restart
```bash
# Auto-restart on failure
while true; do
    python data/continuous_collector.py --hours 1
    echo "Restarting in 5 seconds..."
    sleep 5
done
```

## Data Files

### Location
```
ai-engine/data/collected/
├── oracle_0_data.csv  (BTC/USD)
├── oracle_1_data.csv  (ETH/USD)
├── oracle_2_data.csv  (EUR/USD)
├── oracle_3_data.csv  (GBP/USD)
├── oracle_4_data.csv  (GOLD/USD)
├── oracle_5_data.csv  (OIL/USD)
└── oracle_6_data.csv  (QIE/USD)
```

### File Format
```csv
oracle_id,oracle_name,price,timestamp,datetime,decimals,collection_time
0,BTC_USD,45123.45,1735559400,2025-12-30 10:30:00,8,2025-12-30 10:30:00
0,BTC_USD,45125.67,1735559460,2025-12-30 10:31:00,8,2025-12-30 10:31:00
```

### Backup Data
```bash
# Compress collected data
tar -czf oracle_data_backup.tar.gz data/collected/

# Copy to safe location
cp oracle_data_backup.tar.gz ~/Backups/
```

## Timeline for Hackathon

### If Starting Now (Dec 30):

**Day 1 (Today)**
- Start collection now: `python data/continuous_collector.py`
- Let run overnight
- Meanwhile: Deploy contracts, build frontend

**Day 2 (Dec 31)**
- Morning: Stop collection (have 12+ hours of data)
- Train model: `python train_with_collected.py`
- Test predictions
- Continue collection in background

**Day 3 (Jan 1)**
- Retrain with 48 hours of data (better accuracy)
- Polish UI/UX
- Test end-to-end flow

**Day 4 (Jan 2)**
- Record demo video
- Write documentation
- Final testing

**Day 5 (Jan 3)**
- Submit on HackerEarth

## Alternative: Faster Training

**If you can't wait 24 hours:**

### Use CoinGecko API (15 minutes)
```bash
python quick_train.py
```
Gets 30 days of real Bitcoin data, trains immediately.

### Use Simulated Data (10 minutes)
```bash
python models/price_predictor.py
```
Generates synthetic data, trains model, ready for demo.

## Recommendation

**For hackathon success:**

1. **Start collection NOW** (runs in background)
2. **Use quick_train.py** for immediate demo
3. **Retrain tomorrow** with collected data for better accuracy
4. **Demo shows** you used real QIE oracles (even if supplemented with public data)

This gives you best of both worlds: working demo immediately + improving accuracy over time.

## Commands Summary

```bash
# Start collecting
python data/continuous_collector.py --hours 24

# Check data
python train_with_collected.py --list

# Train model
python train_with_collected.py --oracle 0

# Quick train (no waiting)
python quick_train.py
```
