import requests
from config import GEMINI_URL

def ask_gemini(payload):
    try:
        response = requests.post(GEMINI_URL, json=payload, timeout=15)
        response.raise_for_status()
        return response.json()

    except requests.exceptions.Timeout:
        return {"error": "Gemini timeout"}

    except Exception as e:
        return {"error": f"Gemini error: {e}"}
