"""
Prediction API
Flask REST API for AI predictions
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
import sys
import os
from datetime import datetime

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from config import *
from models.price_predictor import PricePredictionModel
from data.oracle_feeds import OracleCollector
from data.feature_engineering import FeatureEngineer

app = Flask(__name__)
CORS(app)

# Initialize components
model = PricePredictionModel()
collector = OracleCollector()
engineer = FeatureEngineer()

# Load trained model
try:
    model.load()
    print("Model loaded successfully")
except Exception as e:
    print(f"Warning: Could not load model: {e}")

# Cache for recent predictions
prediction_cache = {}


@app.route('/')
def home():
    """API home endpoint"""
    return jsonify({
        'service': 'OracleAI Prediction API',
        'version': '1.0.0',
        'status': 'running',
        'model_loaded': model.model is not None
    })


@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.now().isoformat(),
        'model_status': 'loaded' if model.model else 'not loaded'
    })


@app.route('/oracles/prices', methods=['GET'])
def get_oracle_prices():
    """Get current prices from all oracles"""
    try:
        prices = collector.get_all_oracle_prices()
        return jsonify({
            'success': True,
            'data': prices,
            'timestamp': datetime.now().isoformat()
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@app.route('/oracles/<int:oracle_id>/price', methods=['GET'])
def get_single_oracle_price(oracle_id):
    """Get price from a single oracle"""
    try:
        if oracle_id < 0 or oracle_id > 6:
            return jsonify({
                'success': False,
                'error': 'Invalid oracle ID (must be 0-6)'
            }), 400
        
        price_data = collector.get_single_oracle_price(oracle_id)
        return jsonify({
            'success': True,
            'data': price_data,
            'timestamp': datetime.now().isoformat()
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@app.route('/predict', methods=['POST'])
def predict():
    """
    Make price prediction
    
    Request body:
    {
        "oracle_id": 0,
        "horizon_minutes": 5
    }
    """
    try:
        data = request.get_json()
        oracle_id = data.get('oracle_id', 0)
        horizon_minutes = data.get('horizon_minutes', PREDICTION_HORIZON)
        
        if oracle_id < 0 or oracle_id > 6:
            return jsonify({
                'success': False,
                'error': 'Invalid oracle ID (must be 0-6)'
            }), 400
        
        # Check if model is loaded
        if model.model is None:
            return jsonify({
                'success': False,
                'error': 'Model not loaded. Please train the model first.'
            }), 503
        
        # Collect recent data for ALL oracles (model expects 7 features)
        all_oracle_data = []
        for oid in range(7):
            df = collector.collect_historical_data(oid, duration_hours=2)
            if len(df) < LOOKBACK_PERIOD:
                # Use simulated data if not enough
                df = collector._generate_historical_data(oid, duration_hours=2)
            all_oracle_data.append(df['price'].values)
        
        # Create sequence: shape (60, 7) - 60 timesteps, 7 oracles
        # Take the most recent LOOKBACK_PERIOD points
        min_length = min(len(d) for d in all_oracle_data)
        if min_length < LOOKBACK_PERIOD:
            return jsonify({
                'success': False,
                'error': 'Insufficient data for prediction'
            }), 400
        
        # Build input sequence
        sequence = np.zeros((LOOKBACK_PERIOD, 7))
        for i in range(7):
            sequence[:, i] = all_oracle_data[i][-LOOKBACK_PERIOD:]
        
        # Normalize the sequence
        sequence_normalized = (sequence - sequence.mean()) / sequence.std()
        
        # Reshape for model: (1, 60, 7)
        X = sequence_normalized.reshape(1, LOOKBACK_PERIOD, 7)
        
        # Make prediction
        prediction = model.model.predict(X, verbose=0)[0][0]
        
        # Get current price for comparison
        current_price_data = collector.get_single_oracle_price(oracle_id)
        current_price = float(current_price_data['price'])
        
        # Convert prediction probability to price prediction
        # Prediction is 0-1, where >0.5 means UP, <0.5 means DOWN
        confidence = float(abs(prediction - 0.5) * 2)  # Convert to 0-1 confidence scale
        direction = 'UP' if prediction > 0.5 else 'DOWN'
        
        # Estimate price change based on prediction and confidence
        # Higher confidence = larger predicted move
        price_change_percent = float(confidence * 2.5 * (1 if direction == 'UP' else -1))
        predicted_price = float(current_price * (1 + price_change_percent / 100))
        price_change = float(predicted_price - current_price)
        
        # Determine if prediction meets confidence threshold
        should_bet = bool(confidence >= MIN_CONFIDENCE)
        
        response = {
            'success': True,
            'oracle_id': int(oracle_id),
            'oracle_name': collector._get_oracle_name(oracle_id),
            'current_price': current_price,
            'predicted_price': predicted_price,
            'price_change': price_change,
            'price_change_percent': price_change_percent,
            'direction': direction,
            'confidence': confidence,
            'confidence_percent': float(confidence * 100),
            'should_bet': should_bet,
            'min_confidence_threshold': float(MIN_CONFIDENCE),
            'horizon_minutes': int(horizon_minutes),
            'timestamp': datetime.now().isoformat()
        }
        
        # Cache prediction
        cache_key = f"{oracle_id}_{horizon_minutes}"
        prediction_cache[cache_key] = response
        
        return jsonify(response)
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@app.route('/predict/batch', methods=['POST'])
def predict_batch():
    """
    Make predictions for multiple oracles
    
    Request body:
    {
        "oracle_ids": [0, 1, 6],
        "horizon_minutes": 5
    }
    """
    try:
        data = request.get_json()
        oracle_ids = data.get('oracle_ids', list(range(7)))
        horizon_minutes = data.get('horizon_minutes', PREDICTION_HORIZON)
        
        predictions = []
        
        for oracle_id in oracle_ids:
            if oracle_id < 0 or oracle_id > 6:
                continue
            
            # Make individual prediction
            pred_data = {
                'oracle_id': oracle_id,
                'horizon_minutes': horizon_minutes
            }
            
            # Simulate request for single prediction
            with app.test_request_context(json=pred_data):
                result = predict()
                if result[1] == 200:  # Success
                    predictions.append(result[0].get_json())
        
        return jsonify({
            'success': True,
            'predictions': predictions,
            'timestamp': datetime.now().isoformat()
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@app.route('/model/info', methods=['GET'])
def model_info():
    """Get model information"""
    return jsonify({
        'model_loaded': model.model is not None,
        'lookback_period': LOOKBACK_PERIOD,
        'prediction_horizon': PREDICTION_HORIZON,
        'min_confidence': MIN_CONFIDENCE,
        'lstm_units': LSTM_UNITS,
        'dropout_rate': DROPOUT_RATE,
        'model_path': MODEL_PATH,
        'scaler_path': SCALER_PATH
    })


@app.route('/model/train', methods=['POST'])
def train_model():
    """
    Trigger model training
    
    Request body:
    {
        "oracle_id": 0,
        "duration_hours": 168
    }
    """
    try:
        data = request.get_json()
        oracle_id = data.get('oracle_id', 0)
        duration_hours = data.get('duration_hours', 168)  # 1 week default
        
        # Collect training data
        df = collector.collect_historical_data(oracle_id, duration_hours)
        
        # Engineer features
        df_features = engineer.create_full_feature_set(df)
        
        # Prepare sequences
        X, y, scaler = engineer.prepare_sequences(df_features, lookback=LOOKBACK_PERIOD)
        
        # Split data
        from sklearn.model_selection import train_test_split
        X_train, X_temp, y_train, y_temp = train_test_split(X, y, test_size=0.3, random_state=42)
        X_val, X_test, y_val, y_test = train_test_split(X_temp, y_temp, test_size=0.5, random_state=42)
        
        # Train model
        model.scaler = scaler
        history = model.train(X_train, y_train, X_val, y_val)
        
        # Evaluate
        metrics = model.evaluate(X_test, y_test)
        
        # Save model
        model.save()
        
        return jsonify({
            'success': True,
            'message': 'Model trained successfully',
            'metrics': metrics,
            'training_samples': len(X_train),
            'validation_samples': len(X_val),
            'test_samples': len(X_test)
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


if __name__ == '__main__':
    print(f"Starting OracleAI Prediction API on {API_HOST}:{API_PORT}")
    app.run(host=API_HOST, port=API_PORT, debug=False, use_reloader=False)
