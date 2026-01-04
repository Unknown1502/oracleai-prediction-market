"""
LSTM Price Prediction Model
Neural network for predicting oracle prices
"""

import numpy as np
import tensorflow as tf
from tensorflow import keras
from tensorflow.keras import layers
from tensorflow.keras.callbacks import EarlyStopping, ModelCheckpoint, ReduceLROnPlateau
import joblib
import os
import sys

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from config import *

class PricePredictionModel:
    def __init__(self):
        """Initialize prediction model"""
        self.model = None
        self.scaler = None
        self.lookback = LOOKBACK_PERIOD
        self.history = None
    
    def build_model(self, input_shape):
        """
        Build LSTM neural network
        
        Args:
            input_shape: Shape of input data (timesteps, features)
            
        Returns:
            Compiled Keras model
        """
        model = keras.Sequential([
            # First LSTM layer
            layers.LSTM(
                LSTM_UNITS[0],
                return_sequences=True,
                input_shape=input_shape
            ),
            layers.Dropout(DROPOUT_RATE),
            
            # Second LSTM layer
            layers.LSTM(
                LSTM_UNITS[1],
                return_sequences=True
            ),
            layers.Dropout(DROPOUT_RATE),
            
            # Third LSTM layer
            layers.LSTM(
                LSTM_UNITS[2],
                return_sequences=False
            ),
            layers.Dropout(DROPOUT_RATE),
            
            # Dense layers
            layers.Dense(32, activation='relu'),
            layers.Dropout(DROPOUT_RATE),
            layers.Dense(16, activation='relu'),
            
            # Output layer
            layers.Dense(1)
        ])
        
        # Compile model
        model.compile(
            optimizer=keras.optimizers.Adam(learning_rate=LEARNING_RATE),
            loss='mse',
            metrics=['mae', 'mape']
        )
        
        return model
    
    def train(self, X_train, y_train, X_val, y_val):
        """
        Train the model
        
        Args:
            X_train: Training sequences
            y_train: Training targets
            X_val: Validation sequences
            y_val: Validation targets
            
        Returns:
            Training history
        """
        if self.model is None:
            input_shape = (X_train.shape[1], X_train.shape[2])
            self.model = self.build_model(input_shape)
        
        # Callbacks
        callbacks = [
            EarlyStopping(
                monitor='val_loss',
                patience=10,
                restore_best_weights=True,
                verbose=1
            ),
            ModelCheckpoint(
                MODEL_PATH,
                monitor='val_loss',
                save_best_only=True,
                verbose=1
            ),
            ReduceLROnPlateau(
                monitor='val_loss',
                factor=0.5,
                patience=5,
                min_lr=1e-7,
                verbose=1
            )
        ]
        
        # Train
        self.history = self.model.fit(
            X_train, y_train,
            validation_data=(X_val, y_val),
            epochs=EPOCHS,
            batch_size=BATCH_SIZE,
            callbacks=callbacks,
            verbose=1
        )
        
        return self.history
    
    def predict(self, X, return_confidence=True):
        """
        Make predictions
        
        Args:
            X: Input sequences
            return_confidence: Whether to return confidence score
            
        Returns:
            Predictions and optionally confidence scores
        """
        if self.model is None:
            raise ValueError("Model not trained or loaded")
        
        predictions = self.model.predict(X)
        
        if return_confidence:
            # Calculate confidence based on model uncertainty
            # Using dropout at inference time for uncertainty estimation
            mc_predictions = []
            for _ in range(30):  # Monte Carlo samples
                mc_pred = self.model.predict(X, verbose=0)
                mc_predictions.append(mc_pred)
            
            mc_predictions = np.array(mc_predictions)
            
            # Mean prediction
            mean_pred = mc_predictions.mean(axis=0)
            
            # Confidence as inverse of std deviation
            std_pred = mc_predictions.std(axis=0)
            confidence = 1 / (1 + std_pred)
            
            return mean_pred, confidence
        
        return predictions
    
    def predict_single(self, sequence, scaler=None):
        """
        Predict single sequence with confidence
        
        Args:
            sequence: Single input sequence
            scaler: Scaler to inverse transform prediction
            
        Returns:
            dict: Prediction results
        """
        if len(sequence.shape) == 2:
            sequence = sequence.reshape(1, sequence.shape[0], sequence.shape[1])
        
        prediction, confidence = self.predict(sequence, return_confidence=True)
        
        # Inverse transform if scaler provided
        if scaler:
            # Create dummy array with same shape as training data
            dummy = np.zeros((1, scaler.n_features_in_))
            dummy[0, 0] = prediction[0, 0]
            prediction_original = scaler.inverse_transform(dummy)[0, 0]
        else:
            prediction_original = prediction[0, 0]
        
        return {
            'predicted_price': float(prediction_original),
            'confidence': float(confidence[0, 0]),
            'raw_prediction': float(prediction[0, 0])
        }
    
    def save(self, model_path=MODEL_PATH, scaler_path=SCALER_PATH):
        """Save model and scaler"""
        if self.model:
            os.makedirs(os.path.dirname(model_path), exist_ok=True)
            self.model.save(model_path)
            print(f"Model saved to {model_path}")
        
        if self.scaler:
            os.makedirs(os.path.dirname(scaler_path), exist_ok=True)
            joblib.dump(self.scaler, scaler_path)
            print(f"Scaler saved to {scaler_path}")
    
    def load(self, model_path=MODEL_PATH, scaler_path=SCALER_PATH):
        """Load model and scaler"""
        if os.path.exists(model_path):
            self.model = keras.models.load_model(model_path)
            print(f"Model loaded from {model_path}")
        
        if os.path.exists(scaler_path):
            self.scaler = joblib.load(scaler_path)
            print(f"Scaler loaded from {scaler_path}")
    
    def evaluate(self, X_test, y_test):
        """
        Evaluate model performance
        
        Args:
            X_test: Test sequences
            y_test: Test targets
            
        Returns:
            dict: Evaluation metrics
        """
        if self.model is None:
            raise ValueError("Model not trained or loaded")
        
        loss, mae, mape = self.model.evaluate(X_test, y_test, verbose=0)
        
        # Calculate additional metrics
        predictions = self.model.predict(X_test)
        
        from sklearn.metrics import r2_score, mean_squared_error
        r2 = r2_score(y_test, predictions)
        rmse = np.sqrt(mean_squared_error(y_test, predictions))
        
        return {
            'loss': float(loss),
            'mae': float(mae),
            'mape': float(mape),
            'rmse': float(rmse),
            'r2_score': float(r2)
        }


if __name__ == '__main__':
    # Test the model
    from data.oracle_feeds import OracleCollector
    from data.feature_engineering import FeatureEngineer
    from sklearn.model_selection import train_test_split
    
    print("Collecting data...")
    collector = OracleCollector()
    df = collector.collect_historical_data(0, duration_hours=24)
    
    print("Engineering features...")
    engineer = FeatureEngineer()
    df_features = engineer.create_full_feature_set(df)
    
    print("Preparing sequences...")
    X, y, scaler = engineer.prepare_sequences(df_features, lookback=60)
    
    # Split data
    X_train, X_temp, y_train, y_temp = train_test_split(X, y, test_size=0.3, random_state=42)
    X_val, X_test, y_val, y_test = train_test_split(X_temp, y_temp, test_size=0.5, random_state=42)
    
    print(f"Training data: {X_train.shape}")
    print(f"Validation data: {X_val.shape}")
    print(f"Test data: {X_test.shape}")
    
    print("\nBuilding and training model...")
    model = PricePredictionModel()
    model.scaler = scaler
    
    history = model.train(X_train, y_train, X_val, y_val)
    
    print("\nEvaluating model...")
    metrics = model.evaluate(X_test, y_test)
    print(f"Test Metrics: {metrics}")
    
    print("\nMaking sample prediction...")
    sample = X_test[0]
    result = model.predict_single(sample, scaler)
    print(f"Predicted Price: ${result['predicted_price']:.2f}")
    print(f"Confidence: {result['confidence']*100:.2f}%")
    
    print("\nSaving model...")
    model.save()
