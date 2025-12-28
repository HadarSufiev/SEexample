# meetings.py
from flask import Blueprint, request, jsonify
from server_utils import get_db_connection
import psycopg2

# יצירת Blueprint
meetings_bp = Blueprint('meetings', __name__)


# ----------------------------------------------------------------------
# 1. GET /meetings/bride/<user_id> - שליפת פגישות של כלה
# ----------------------------------------------------------------------
@meetings_bp.route('/meetings/bride/<int:user_id>', methods=['GET'])
def get_bride_meetings(user_id):
    """שולף את כל הפגישות המתוכננות של כלה ספציפית."""
    try:
        conn = get_db_connection()
        cur = conn.cursor()

        # הערה: יש לוודא ששם הטבלה הוא 'meetings' (כפי שמופיע בקריאות)
        cur.execute("""
            SELECT id, bride_id, instructor_id, date, time, topic, status
            FROM meetings
            WHERE bride_id = %s
            ORDER BY date, time
        """, (user_id,))

        rows = cur.fetchall()

        meetings = [{
            "id": str(r[0]),
            "brideId": str(r[1]),
            "instructorId": str(r[2]),
            "date": r[3].strftime('%Y-%m-%d'),  # המרה לפורמט תאריך נכון
            "time": str(r[4]),
            "topic": r[5],
            "status": r[6]
        } for r in rows]

        cur.close()
        conn.close()
        return jsonify(meetings), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ----------------------------------------------------------------------
# 2. POST /meetings - קביעת פגישה חדשה
# ----------------------------------------------------------------------
@meetings_bp.route('/meetings', methods=['POST'])
def create_meeting():
    """יוצר רשומת פגישה חדשה ביומן."""
    data = request.get_json()

    # ודא שכל השדות הנדרשים קיימים
    required_fields = ['brideId', 'instructorId', 'date', 'time', 'topic']
    if not all(k in data for k in required_fields):
        return jsonify({"message": "Missing required meeting fields"}), 400

    bride_id = data['brideId']
    instructor_id = data['instructorId']
    date = data['date']
    time = data['time']
    topic = data['topic']
    status = 'pending'  # סטטוס ראשוני

    try:
        conn = get_db_connection()
        cur = conn.cursor()

        cur.execute("""
            INSERT INTO meetings (bride_id, instructor_id, date, time, topic, status)
            VALUES (%s, %s, %s, %s, %s, %s)
            RETURNING id, bride_id, instructor_id, date, time, topic, status
        """, (bride_id, instructor_id, date, time, topic, status))

        saved_meeting = cur.fetchone()
        conn.commit()

        # החזרת האובייקט המלא כפי שנוצר (לשם עדכון ה-state ב-Frontend)
        result = {
            "id": str(saved_meeting[0]),
            "brideId": str(saved_meeting[1]),
            "instructorId": str(saved_meeting[2]),
            "date": saved_meeting[3].strftime('%Y-%m-%d'),
            "time": str(saved_meeting[4]),
            "topic": saved_meeting[5],
            "status": saved_meeting[6]
        }

        cur.close()
        conn.close()
        return jsonify(result), 201

    except Exception as e:
        # כאן יכולות להיות שגיאות IntegrityError אם ה-FK לא תקין
        return jsonify({"error": str(e)}), 500

# ----------------------------------------------------------------------
# הערה: עליך לוודא שהטבלה 'meetings' קיימת במסד הנתונים
# ----------------------------------------------------------------------
# דוגמה ל-CREATE TABLE (אם חסר לך)
# CREATE TABLE meetings (
#     id SERIAL PRIMARY KEY,
#     bride_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
#     instructor_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
#     date DATE NOT NULL,
#     time TIME NOT NULL,
#     topic VARCHAR(255),
#     status VARCHAR(50) DEFAULT 'pending'
# );