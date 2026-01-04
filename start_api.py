"""Simple API starter script"""
import sys
import os

# Add ai-engine to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'ai-engine'))

# Change to ai-engine directory
os.chdir(os.path.join(os.path.dirname(__file__), 'ai-engine'))

# Import and run the API
from api.prediction_api import app, API_HOST, API_PORT

if __name__ == '__main__':
    print(f"Starting OracleAI Prediction API on {API_HOST}:{API_PORT}")
    app.run(host=API_HOST, port=API_PORT, debug=False, use_reloader=False, threaded=True)
