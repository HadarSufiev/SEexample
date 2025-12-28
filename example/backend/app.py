# app.py
from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
from dotenv import load_dotenv
import os
import json

from server_utils import get_db_connection, producer, KAFKA_TOPIC

# --- Load environment variables ---
load_dotenv()

# ----------------------------
# Create Flask app
# ----------------------------
app = Flask(__name__)
CORS(app)

# ----------------------------
# Import Blueprints
# ----------------------------
from routes.contacts import contacts_bp
from routes.auth import auth_bp
from routes.brides import brides_bp
from routes.ratings import ratings_bp
from routes.instructors import bp as instructors_bp
from routes.meetings import meetings_bp
from routes.messages import messages_bp

# Register Blueprints
app.register_blueprint(contacts_bp)
app.register_blueprint(auth_bp)
app.register_blueprint(brides_bp)
app.register_blueprint(ratings_bp)
app.register_blueprint(instructors_bp)
app.register_blueprint(meetings_bp)
app.register_blueprint(messages_bp)


# ----------------------------
# Gemini Proxy Route
# ----------------------------
GEMINI_SERVICE_URL = "http://gemini_service:3001/generate-bio"

@app.route('/generate-bio', methods=['POST'])
@app.route('/api/generate-bio', methods=['POST'])
def generate_bio_proxy():
    data = request.get_json()
    required_keys = ['name', 'experience', 'style', 'keyPoints']

    if not all(key in data for key in required_keys):
        return jsonify({"error": "Missing parameters for bio generation."}), 400

    print("Proxy: Forwarding request to Gemini service...")

    try:
        response = requests.post(GEMINI_SERVICE_URL, json=data, timeout=15)
        response.raise_for_status()
        return jsonify(response.json()), response.status_code
    except requests.exceptions.Timeout:
        return jsonify({"error": "Gemini service timed out."}), 504
    except requests.exceptions.RequestException as e:
        print(f"Proxy Error: {e}")
        return jsonify({"error": "Failed to communicate with Gemini service."}), 503
    except Exception as e:
        print(f"Unexpected Error in Proxy: {e}")
        return jsonify({"error": "Internal server error."}), 500


# ----------------------------
# Main
# ----------------------------
if __name__ == '__main__':
    # host='0.0.0.0' allows access from outside Docker container
    app.run(debug=True, host='0.0.0.0', port=3000)
