# OracleAI API Documentation

REST API for AI-powered price predictions on QIE Blockchain oracles.

## Base URL

```
http://localhost:5000 (Development)
https://api.oracleai.xyz (Production)
```

## Authentication

No authentication required for public endpoints.

## Endpoints

### Health Check

#### GET /

Get API information.

**Response:**
```json
{
  "service": "OracleAI Prediction API",
  "version": "1.0.0",
  "status": "running",
  "model_loaded": true
}
```

#### GET /health

Health check endpoint.

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2025-12-30T10:30:00Z",
  "model_status": "loaded"
}
```

---

### Oracle Prices

#### GET /oracles/prices

Get current prices from all oracles.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "oracle_id": 0,
      "oracle_name": "BTC_USD",
      "price": 45000.00,
      "timestamp": 1735559400,
      "datetime": "2025-12-30T10:30:00"
    },
    ...
  ],
  "timestamp": "2025-12-30T10:30:00Z"
}
```

#### GET /oracles/:oracle_id/price

Get price from a single oracle.

**Parameters:**
- `oracle_id` (path, required): Oracle identifier (0-6)

**Response:**
```json
{
  "success": true,
  "data": {
    "oracle_id": 0,
    "oracle_name": "BTC_USD",
    "price": 45000.00,
    "timestamp": 1735559400,
    "datetime": "2025-12-30T10:30:00"
  },
  "timestamp": "2025-12-30T10:30:00Z"
}
```

**Error Response:**
```json
{
  "success": false,
  "error": "Invalid oracle ID (must be 0-6)"
}
```

---

### Predictions

#### POST /predict

Make AI price prediction for an oracle.

**Request Body:**
```json
{
  "oracle_id": 0,
  "horizon_minutes": 5
}
```

**Parameters:**
- `oracle_id` (number, required): Oracle identifier (0-6)
- `horizon_minutes` (number, optional): Prediction time horizon in minutes (default: 5)

**Response:**
```json
{
  "success": true,
  "oracle_id": 0,
  "oracle_name": "BTC_USD",
  "current_price": 45000.00,
  "predicted_price": 45500.00,
  "price_change": 500.00,
  "price_change_percent": 1.11,
  "direction": "UP",
  "confidence": 0.78,
  "confidence_percent": 78.0,
  "should_bet": true,
  "min_confidence_threshold": 0.65,
  "horizon_minutes": 5,
  "timestamp": "2025-12-30T10:30:00Z"
}
```

**Direction Values:**
- `UP`: Price predicted to increase
- `DOWN`: Price predicted to decrease
- `NEUTRAL`: No significant change predicted

**Confidence:**
- Range: 0.0 to 1.0
- < 0.65: Low confidence (not recommended)
- 0.65 - 0.75: Medium confidence
- > 0.75: High confidence (recommended)

**Error Response:**
```json
{
  "success": false,
  "error": "Model not loaded. Please train the model first."
}
```

#### POST /predict/batch

Make predictions for multiple oracles.

**Request Body:**
```json
{
  "oracle_ids": [0, 1, 6],
  "horizon_minutes": 5
}
```

**Parameters:**
- `oracle_ids` (array, optional): Array of oracle IDs (default: all oracles [0-6])
- `horizon_minutes` (number, optional): Prediction horizon in minutes (default: 5)

**Response:**
```json
{
  "success": true,
  "predictions": [
    {
      "success": true,
      "oracle_id": 0,
      "oracle_name": "BTC_USD",
      ...
    },
    ...
  ],
  "timestamp": "2025-12-30T10:30:00Z"
}
```

---

### Model Information

#### GET /model/info

Get AI model configuration and status.

**Response:**
```json
{
  "model_loaded": true,
  "lookback_period": 60,
  "prediction_horizon": 5,
  "min_confidence": 0.65,
  "lstm_units": [128, 64, 32],
  "dropout_rate": 0.2,
  "model_path": "models/trained_model.h5",
  "scaler_path": "models/scaler.pkl"
}
```

#### POST /model/train

Trigger model training (admin only in production).

**Request Body:**
```json
{
  "oracle_id": 0,
  "duration_hours": 168
}
```

**Parameters:**
- `oracle_id` (number, required): Oracle to train on
- `duration_hours` (number, optional): Hours of historical data (default: 168 = 1 week)

**Response:**
```json
{
  "success": true,
  "message": "Model trained successfully",
  "metrics": {
    "loss": 0.0045,
    "mae": 0.021,
    "mape": 1.89,
    "rmse": 0.067,
    "r2_score": 0.92
  },
  "training_samples": 5000,
  "validation_samples": 1500,
  "test_samples": 1500
}
```

---

## Error Codes

| Code | Description |
|------|-------------|
| 400 | Bad Request - Invalid parameters |
| 500 | Internal Server Error |
| 503 | Service Unavailable - Model not loaded |

## Rate Limiting

No rate limiting in development. Production limits:
- 100 requests per minute per IP
- 1000 requests per hour per IP

## Oracle IDs

| ID | Oracle | Description |
|----|--------|-------------|
| 0 | BTC_USD | Bitcoin to USD |
| 1 | ETH_USD | Ethereum to USD |
| 2 | EUR_USD | Euro to USD |
| 3 | GBP_USD | British Pound to USD |
| 4 | GOLD_USD | Gold to USD |
| 5 | OIL_USD | Oil to USD |
| 6 | QIE_USD | QIE to USD |

## Examples

### cURL

```bash
# Get all oracle prices
curl http://localhost:5000/oracles/prices

# Get single oracle price
curl http://localhost:5000/oracles/0/price

# Make prediction
curl -X POST http://localhost:5000/predict \
  -H "Content-Type: application/json" \
  -d '{"oracle_id": 0, "horizon_minutes": 5}'

# Batch predictions
curl -X POST http://localhost:5000/predict/batch \
  -H "Content-Type: application/json" \
  -d '{"oracle_ids": [0, 1, 6]}'
```

### JavaScript

```javascript
// Get oracle prices
const prices = await fetch('http://localhost:5000/oracles/prices')
  .then(res => res.json())

// Make prediction
const prediction = await fetch('http://localhost:5000/predict', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ oracle_id: 0, horizon_minutes: 5 })
}).then(res => res.json())
```

### Python

```python
import requests

# Get oracle prices
response = requests.get('http://localhost:5000/oracles/prices')
prices = response.json()

# Make prediction
response = requests.post('http://localhost:5000/predict', json={
    'oracle_id': 0,
    'horizon_minutes': 5
})
prediction = response.json()
```

## Websocket Support (Future)

Real-time price updates and predictions via WebSocket (planned for v2.0):

```javascript
const ws = new WebSocket('ws://localhost:5000/ws')

ws.on('message', (data) => {
  const update = JSON.parse(data)
  console.log('Price update:', update)
})

ws.send(JSON.stringify({ 
  action: 'subscribe', 
  oracles: [0, 1] 
}))
```

## Support

- API Issues: GitHub Issues
- Feature Requests: GitHub Discussions
- Developer Chat: Telegram
