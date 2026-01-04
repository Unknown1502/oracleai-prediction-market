"""
OracleAI - AI Engine Configuration
"""

import os
from dotenv import load_dotenv

load_dotenv()

# Network Configuration
QIE_TESTNET_RPC = os.getenv('QIE_TESTNET_RPC', 'https://rpc1testnet.qie.digital')
QIE_MAINNET_RPC = os.getenv('QIE_MAINNET_RPC', 'https://rpc1mainnet.qie.digital/')

# Contract Addresses (deployed to QIE Testnet)
ORACLE_AGGREGATOR_ADDRESS = os.getenv('ORACLE_AGGREGATOR_ADDRESS', '0x7D32a1a8934D0C2C3D374db57B0Dc6b6E75566B9')
PREDICTION_MARKET_ADDRESS = os.getenv('PREDICTION_MARKET_ADDRESS', '0x97d3e0b1155370323898B4ABfCAD7Ba306136093')

# Oracle IDs
ORACLES = {
    'BTC_USD': 0,
    'ETH_USD': 1,
    'EUR_USD': 2,
    'GBP_USD': 3,
    'GOLD_USD': 4,
    'OIL_USD': 5,
    'QIE_USD': 6
}

# AI Model Configuration
MODEL_PATH = 'models/trained_model.h5'
SCALER_PATH = 'models/scaler.pkl'
LOOKBACK_PERIOD = 60  # 60 time steps for LSTM
PREDICTION_HORIZON = 5  # Predict 5 minutes ahead

# Model Parameters
LSTM_UNITS = [128, 64, 32]
DROPOUT_RATE = 0.2
LEARNING_RATE = 0.001
BATCH_SIZE = 32
EPOCHS = 100

# Trading Parameters
MIN_CONFIDENCE = float(os.getenv('MIN_CONFIDENCE_THRESHOLD', '0.65'))
MAX_POSITION_SIZE = 100  # Maximum bet size in QIE

# API Configuration
API_HOST = '0.0.0.0'
API_PORT = int(os.getenv('PREDICTION_API_PORT', '5000'))
API_DEBUG = os.getenv('FLASK_ENV', 'development') == 'development'

# Data Collection
DATA_COLLECTION_INTERVAL = 60  # Collect data every 60 seconds
DATA_RETENTION_DAYS = 90  # Keep 90 days of historical data

# Demo Mode (use simulated data if oracles unavailable)
DEMO_MODE = os.getenv('DEMO_MODE', 'true').lower() == 'true'

# Feature Engineering
TECHNICAL_INDICATORS = [
    'SMA_20',
    'EMA_12',
    'RSI_14',
    'MACD',
    'BOLLINGER_UPPER',
    'BOLLINGER_LOWER',
    'ATR_14'
]

# Logging
LOG_LEVEL = 'INFO'
LOG_FILE = 'logs/ai_engine.log'
