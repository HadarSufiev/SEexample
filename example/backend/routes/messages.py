# messages.py
from flask import Blueprint, request, jsonify
from server_utils import get_db_connection
import psycopg2

# יצירת Blueprint
messages_bp = Blueprint('messages', __name__)


# ----------------------------------------------------------------------
# 1. GET /messages/bride/<user_id> - שליפת הודעות של כלה
# ----------------------------------------------------------------------
@messages_bp.route('/messages/bride/<int:user_id>', methods=['GET'])
def get_bride_messages(user_id):
    """שולף את כל ההודעות הקשורות לכלה ספציפית."""
    try:
        conn = get_db_connection()
        cur = conn.cursor()

        # הערה: עדיף לשלוף לפי bride_id ו-instructor_id אם נדרש סינון,
        # אך כאן שולפים את כל ההודעות שבהן הכלה היא צד מעורב.
        cur.execute("""
            SELECT id, bride_id, instructor_id, sender_id, content, timestamp
            FROM messages
            WHERE bride_id = %s OR instructor_id = %s
            ORDER BY timestamp ASC
        """, (user_id, user_id))

        rows = cur.fetchall()

        messages = [{
            "id": str(r[0]),
            "brideId": str(r[1]),
            "instructorId": str(r[2]),
            "senderId": str(r[3]),
            "content": r[4],
            # המרת timestamp לפורמט קריא אם צריך, או שימוש בזמן UTC
            "timestamp": r[5].isoformat() if r[5] else None
        } for r in rows]

        cur.close()
        conn.close()
        return jsonify(messages), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ----------------------------------------------------------------------
# 2. POST /messages - שליחת הודעה חדשה
# ----------------------------------------------------------------------
@messages_bp.route('/messages', methods=['POST'])
def create_message():
    """יוצר רשומת הודעה חדשה."""
    data = request.get_json()

    required_fields = ['brideId', 'instructorId', 'senderId', 'content']
    if not all(k in data for k in required_fields):
        return jsonify({"message": "Missing required message fields"}), 400

    bride_id = data['brideId']
    instructor_id = data['instructorId']
    sender_id = data['senderId']
    content = data['content']

    try:
        conn = get_db_connection()
        cur = conn.cursor()

        cur.execute("""
            INSERT INTO messages (bride_id, instructor_id, sender_id, content)
            VALUES (%s, %s, %s, %s)
            RETURNING id, bride_id, instructor_id, sender_id, content, timestamp
        """, (bride_id, instructor_id, sender_id, content))

        saved_message = cur.fetchone()
        conn.commit()

        # החזרת האובייקט המלא כפי שנוצר
        result = {
            "id": str(saved_message[0]),
            "brideId": str(saved_message[1]),
            "instructorId": str(saved_message[2]),
            "senderId": str(saved_message[3]),
            "content": saved_message[4],
            "timestamp": saved_message[5].isoformat() if saved_message[5] else None
        }

        cur.close()
        conn.close()
        return jsonify(result), 201

    except Exception as e:
        return jsonify({"error": str(e)}), 500

# ----------------------------------------------------------------------
# הערה: עליך לוודא שהטבלה 'messages' קיימת במסד הנתונים
# ----------------------------------------------------------------------
# דוגמה ל-CREATE TABLE (אם חסר לך):
# CREATE TABLE messages (
#     id SERIAL PRIMARY KEY,
#     bride_id INTEGER REFERENCES users(id),
#     instructor_id INTEGER REFERENCES users(id),
#     sender_id INTEGER REFERENCES users(id),
#     content TEXT NOT NULL,
#     timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
# );