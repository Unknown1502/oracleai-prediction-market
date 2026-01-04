# OracleAI - Quick Start Guide

Get OracleAI running in under 10 minutes.

## Prerequisites

- Node.js 18+
- Python 3.9+
- Git
- MetaMask or Web3 wallet

## Installation

### 1. Clone and Install

```bash
git clone https://github.com/yourusername/oracleai-qie.git
cd oracleai-qie
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` with your configuration:
```env
DEPLOYER_PRIVATE_KEY=your_private_key
QIE_TESTNET_RPC=https://testnet-rpc.qie.digital
NEXT_PUBLIC_API_URL=http://localhost:5000
```

### 3. Compile Contracts

```bash
npm run compile
```

### 4. Deploy to QIE Testnet

```bash
npm run deploy:testnet
```

Save the contract addresses from the output.

### 5. Setup AI Engine

```bash
cd ai-engine
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

Update `ai-engine/config.py` with deployed contract addresses.

### 6. Train AI Model (Optional)

For testing, you can skip training and use simulated data. To train:

```bash
python models/price_predictor.py
```

This collects historical data and trains the LSTM model (takes 15-30 minutes).

### 7. Start API Server

```bash
python api/prediction_api.py
```

API will start on http://localhost:5000

### 8. Start Frontend

Open new terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend will start on http://localhost:3000

## Quick Test

1. Open http://localhost:3000 in your browser
2. Connect MetaMask (switch to QIE Testnet if needed)
3. Get test QIE tokens from faucet
4. Select an oracle (e.g., BTC/USD)
5. View AI prediction
6. Place a small test prediction
7. Wait for settlement

## Testnet Faucet

Get test QIE tokens:
```
Visit: https://faucet.qie.digital
Enter your address
Receive 10 test QIE
```

## Adding QIE Testnet to MetaMask

```
Network Name: QIE Testnet
RPC URL: https://testnet-rpc.qie.digital
Chain ID: 25000
Currency Symbol: QIE
Block Explorer: https://testnet-explorer.qie.digital
```

## Common Issues

### "Oracle not registered" error
- Oracles need to be registered by contract owner
- Check `scripts/deploy.js` completed successfully
- Verify oracle addresses in `.env`

### AI predictions not loading
- Ensure API server is running on port 5000
- Check `NEXT_PUBLIC_API_URL` in frontend `.env`
- For testing, API will use simulated data if model not trained

### Transaction fails
- Ensure sufficient QIE balance
- Check gas limits
- Verify network connection

### Module not found errors
- Run `npm install` in root
- Run `npm install` in frontend folder
- Run `pip install -r requirements.txt` in ai-engine

## Development Workflow

### Running Tests

```bash
# Smart contract tests
npm run test

# With coverage
npm run coverage
```

### Recompiling Contracts

```bash
npm run compile
```

### Redeploying

```bash
npm run deploy:testnet
```

Remember to update contract addresses in:
- `frontend/.env`
- `ai-engine/config.py`

### Hot Reload

Both frontend and API support hot reload:
- Frontend: Saves automatically reload
- API: Restart server after code changes

## Project Structure

```
oracleai-qie/
├── contracts/          # Solidity contracts
├── ai-engine/         # Python AI engine
│   ├── api/          # Flask API
│   ├── models/       # ML models
│   └── data/         # Data collection
├── frontend/          # Next.js app
│   ├── pages/        # React pages
│   ├── components/   # React components
│   └── hooks/        # Custom hooks
├── scripts/           # Deploy scripts
└── test/             # Contract tests
```

## Next Steps

1. **Customize AI Model**: Tune hyperparameters in `ai-engine/config.py`
2. **Add Features**: Extend contracts or UI
3. **Train on Real Data**: Collect and train on actual oracle data
4. **Deploy to Mainnet**: Follow deployment guide
5. **Create Demo Video**: Record for hackathon submission

## Useful Commands

```bash
# Compile contracts
npm run compile

# Run tests
npm run test

# Deploy
npm run deploy:testnet

# Start API
cd ai-engine && python api/prediction_api.py

# Start frontend
cd frontend && npm run dev

# Check contract size
npx hardhat size-contracts
```

## Getting Help

- Developer Telegram: https://t.me/+PyP385qw3qNkOTE1
- Documentation: `docs/` folder
- GitHub Issues: Report bugs

## Ready to Submit?

Checklist:
- [ ] Contracts deployed to testnet
- [ ] AI model trained or using simulated data
- [ ] Frontend accessible and working
- [ ] Demo video recorded (3-5 minutes)
- [ ] GitHub repository public
- [ ] Documentation complete
- [ ] Tested end-to-end flow

Submit on HackerEarth: https://qie-blockchain-hackathon.hackerearth.com/
