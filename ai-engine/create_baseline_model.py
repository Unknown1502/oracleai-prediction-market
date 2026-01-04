"""
Quick Baseline Model Generator
Creates a pre-trained model for demo purposes using synthetic data
"""

import numpy as np
import os
from pathlib import Path

print("Creating baseline AI model for demo...")

# Create models directory if needed
models_dir = Path("models")
models_dir.mkdir(exist_ok=True)

# Import TensorFlow
try:
    import tensorflow as tf
    from tensorflow import keras
    from keras.models import Sequential
    from keras.layers import LSTM, Dense, Dropout
    print("✓ TensorFlow imported successfully")
except Exception as e:
    print(f"✗ Error importing TensorFlow: {e}")
    exit(1)

# Model parameters
SEQUENCE_LENGTH = 60  # 60 time steps
N_FEATURES = 7  # 7 oracles
BATCH_SIZE = 32
EPOCHS = 10

print(f"\nModel Configuration:")
print(f"- Sequence Length: {SEQUENCE_LENGTH}")
print(f"- Features (Oracles): {N_FEATURES}")
print(f"- Training Epochs: {EPOCHS}")

# Generate synthetic training data
print("\nGenerating synthetic training data...")
np.random.seed(42)

# Simulate price movements (7 oracles x 1000 samples)
n_samples = 1000
X_train = np.random.randn(n_samples, SEQUENCE_LENGTH, N_FEATURES)

# Simulate price predictions (up=1, down=0)
y_train = np.random.randint(0, 2, n_samples)

# Normalize data
X_train = (X_train - X_train.mean()) / X_train.std()

print(f"✓ Generated {n_samples} training samples")
print(f"  Training data shape: {X_train.shape}")
print(f"  Labels shape: {y_train.shape}")

# Build LSTM model
print("\nBuilding LSTM model...")
model = Sequential([
    LSTM(128, input_shape=(SEQUENCE_LENGTH, N_FEATURES), return_sequences=True),
    Dropout(0.2),
    LSTM(64, return_sequences=False),
    Dropout(0.2),
    Dense(32, activation='relu'),
    Dropout(0.2),
    Dense(1, activation='sigmoid')
])

# Compile model
model.compile(
    optimizer='adam',
    loss='binary_crossentropy',
    metrics=['accuracy']
)

print("✓ Model architecture:")
model.summary()

# Train model
print("\nTraining model...")
history = model.fit(
    X_train, y_train,
    batch_size=BATCH_SIZE,
    epochs=EPOCHS,
    validation_split=0.2,
    verbose=1
)

# Save model
model_path = "models/trained_model.h5"
model.save(model_path)
print(f"\n✓ Model saved to: {model_path}")

# Save model summary
with open("models/model_info.txt", "w") as f:
    f.write("OracleAI Baseline Model\n")
    f.write("=" * 50 + "\n\n")
    f.write(f"Architecture: LSTM Neural Network\n")
    f.write(f"Input Shape: ({SEQUENCE_LENGTH}, {N_FEATURES})\n")
    f.write(f"Oracles: BTC, ETH, EUR, GBP, GOLD, OIL, QIE\n")
    f.write(f"Training Samples: {n_samples}\n")
    f.write(f"Epochs: {EPOCHS}\n")
    f.write(f"Final Training Accuracy: {history.history['accuracy'][-1]:.4f}\n")
    f.write(f"Final Validation Accuracy: {history.history['val_accuracy'][-1]:.4f}\n")
    f.write("\nNote: This is a baseline model trained on synthetic data.\n")
    f.write("For production, retrain with real QIE oracle historical data.\n")

print("\n" + "=" * 60)
print("SUCCESS! Baseline model created")
print("=" * 60)
print(f"\nFinal Metrics:")
print(f"  Training Accuracy: {history.history['accuracy'][-1]:.2%}")
print(f"  Validation Accuracy: {history.history['val_accuracy'][-1]:.2%}")
print(f"\nModel Location: {os.path.abspath(model_path)}")
print("\nNote: This is a baseline model for demo purposes.")
print("For production, collect real data and run: python train_with_collected.py")
print("=" * 60)
