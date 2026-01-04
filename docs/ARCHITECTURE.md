# OracleAI Project Structure

Complete guide to the OracleAI codebase.

## Directory Overview

```
oracleai-qie/
├── contracts/              # Solidity smart contracts
├── ai-engine/             # Python AI/ML engine
├── frontend/              # Next.js web application
├── scripts/               # Deployment scripts
├── test/                  # Contract tests
└── docs/                  # Documentation
```

## Smart Contracts

### Core Contracts

#### OracleAggregator.sol
- Aggregates price data from 7 QIE oracles
- Provides unified interface for price feeds
- Cache mechanism for gas optimization
- Oracle health monitoring

**Key Functions:**
- `registerOracle(uint8 oracleId, address oracleAddress)` - Register oracle
- `getLatestPrice(uint8 oracleId)` - Get price from oracle
- `getAllLatestPrices()` - Get all oracle prices
- `updatePriceCache(uint8 oracleId)` - Update cache

#### PredictionMarket.sol
- Core betting logic
- Automated settlement after expiry
- Fee distribution to treasury and validators
- Tracks statistics and volume

**Key Functions:**
- `placePrediction(uint8 oracleId, int256 predictedPrice, uint256 durationMinutes)` - Place bet
- `settlePrediction(uint256 predictionId)` - Settle after expiry
- `getUserPredictions(address user)` - Get user's predictions
- `getGlobalStats()` - Get platform statistics

#### ValidatorRewards.sol
- Manages validator registration and staking
- Distributes transaction fees proportionally
- Handles reward claims with cooldown
- Tracks validator performance

**Key Functions:**
- `registerValidator()` - Register as validator with stake
- `addStake()` - Increase validator stake
- `distributeFees()` - Distribute fees to validators
- `claimRewards()` - Claim accumulated rewards

#### QIEDEXIntegration.sol
- Interface with QIEDEX token factory
- Create prediction pool tokens
- Add liquidity to tokens
- Track token ownership

**Key Functions:**
- `createPredictionToken(name, symbol, totalSupply, oracleId)` - Create token
- `addLiquidity(tokenId, tokenAmount, qieAmount)` - Add liquidity
- `getTokenInfo(tokenId)` - Get token details

#### ReputationSystem.sol
- Tracks AI model accuracy on-chain
- User reputation scoring
- Level system (Novice to Platinum)
- Transparent performance metrics

**Key Functions:**
- `registerModel(string modelId)` - Register AI model
- `recordPrediction(modelId, correct, confidence)` - Record result
- `getModelAccuracy(modelId)` - Get model stats
- `updateUserReputation(user, betAmount, won, payout)` - Update reputation

## AI Engine

### Data Collection

#### oracle_feeds.py
- Connects to QIE blockchain via Web3
- Fetches real-time oracle prices
- Collects historical data
- Saves to CSV for training

**Key Classes:**
- `OracleCollector` - Main data collector

**Key Methods:**
- `get_single_oracle_price(oracle_id)` - Fetch single oracle
- `get_all_oracle_prices()` - Fetch all oracles
- `collect_historical_data(oracle_id, duration_hours)` - Historical data

#### feature_engineering.py
- Creates technical indicators (SMA, EMA, RSI, MACD, Bollinger Bands)
- Adds time-based features (hour, day, cyclical encoding)
- Price change features (returns, volatility)
- Lag features
- Prepares sequences for LSTM

**Key Classes:**
- `FeatureEngineer` - Feature engineering pipeline

**Key Methods:**
- `add_technical_indicators(df)` - Add indicators
- `add_time_features(df)` - Add time features
- `prepare_sequences(df, lookback)` - Prepare LSTM sequences

### ML Model

#### price_predictor.py
- LSTM neural network for price prediction
- Multi-layer architecture (128, 64, 32 units)
- Dropout for regularization
- Monte Carlo dropout for uncertainty estimation

**Key Classes:**
- `PricePredictionModel` - Main model class

**Key Methods:**
- `build_model(input_shape)` - Build LSTM architecture
- `train(X_train, y_train, X_val, y_val)` - Train model
- `predict(X, return_confidence)` - Make predictions with confidence
- `predict_single(sequence, scaler)` - Predict single sequence
- `evaluate(X_test, y_test)` - Evaluate performance

### API

#### prediction_api.py
- Flask REST API for predictions
- Endpoints for oracle prices
- Batch prediction support
- Model training endpoint

**Key Endpoints:**
- `GET /` - API information
- `GET /health` - Health check
- `GET /oracles/prices` - All oracle prices
- `GET /oracles/<id>/price` - Single oracle price
- `POST /predict` - Make prediction
- `POST /predict/batch` - Batch predictions
- `GET /model/info` - Model information
- `POST /model/train` - Trigger training

## Frontend

### Pages

#### index.tsx
- Main dashboard
- Oracle price display
- AI prediction view
- Bet placement interface
- User statistics

### Components

#### Header.tsx
- Navigation bar
- Wallet connection
- Account display

#### OraclePrices.tsx
- Live oracle price grid
- Auto-refreshing (10s interval)
- Oracle selection

#### PredictionCard.tsx
- AI prediction display
- Confidence visualization
- Price change indicators
- Recommendation system

#### PlaceBet.tsx
- Bet placement form
- Amount, price, duration inputs
- Fee calculation
- Transaction execution

#### UserStats.tsx
- User performance metrics
- Win rate, reputation
- Level system display

### Hooks

#### useWallet.ts
- Web3 wallet management
- MetaMask integration
- Network switching
- Account monitoring

## Configuration

### Environment Variables

#### Root .env
```
QIE_TESTNET_RPC=https://testnet-rpc.qie.digital
QIE_MAINNET_RPC=https://mainnet-rpc.qie.digital
DEPLOYER_PRIVATE_KEY=your_key_here
ORACLE_*_ADDRESS=oracle_addresses
QIEDEX_FACTORY_ADDRESS=factory_address
AI_MODEL_PATH=./ai-engine/models/trained_model.h5
PREDICTION_API_PORT=5000
```

#### AI Engine config.py
- Network configuration
- Contract addresses
- Oracle mappings
- Model parameters
- API settings

### Hardhat Configuration

#### hardhat.config.js
- Solidity 0.8.20
- Optimizer enabled (200 runs)
- QIE testnet and mainnet networks
- Gas reporter configuration

## Deployment

### Steps

1. **Install Dependencies**
```bash
npm install
cd ai-engine && pip install -r requirements.txt
cd frontend && npm install
```

2. **Configure Environment**
```bash
cp .env.example .env
# Edit .env with your configuration
```

3. **Compile Contracts**
```bash
npm run compile
```

4. **Run Tests**
```bash
npm run test
```

5. **Deploy to Testnet**
```bash
npm run deploy:testnet
```

6. **Train AI Model**
```bash
cd ai-engine
python models/price_predictor.py
```

7. **Start API**
```bash
cd ai-engine
python api/prediction_api.py
```

8. **Start Frontend**
```bash
cd frontend
npm run dev
```

## Testing

### Smart Contract Tests

Located in `test/` directory:
- `OracleAggregator.test.js` - Oracle aggregation tests
- `PredictionMarket.test.js` - Betting logic tests
- `ValidatorRewards.test.js` - Validator system tests

Run tests:
```bash
npm run test
npm run coverage
```

### Integration Testing

Test AI integration:
```bash
cd ai-engine
python -m pytest tests/
```

## Key Features

1. **Multi-Oracle AI**: Trained on all 7 QIE oracles
2. **Instant Settlement**: 3-second finality
3. **Low Fees**: Near-zero gas costs
4. **QIEDEX Integration**: One-click token creation
5. **Validator Rewards**: Fee distribution system
6. **Reputation System**: On-chain accuracy tracking
7. **Responsive UI**: Next.js with Tailwind CSS

## Security

- OpenZeppelin contracts for security
- Reentrancy guards on all state changes
- Access control with Ownable
- Emergency pause functionality
- Input validation
- Oracle health checks

## Performance

- Supports 30,000 TPS (QIE capacity)
- 3-second block finality
- <100ms AI inference time
- Optimized gas usage
- Caching for frequently accessed data

## Future Enhancements

1. Mobile app development
2. Advanced AI models (Transformer, GRU)
3. Social features and leaderboards
4. Cross-chain bridge integration
5. Governance token
6. Validator staking pools
7. NFT achievement system

## Support

- Developer Telegram: https://t.me/+PyP385qw3qNkOTE1
- Documentation: docs/
- Issues: GitHub issues
