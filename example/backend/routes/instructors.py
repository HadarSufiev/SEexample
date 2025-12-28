# instructors.py
from flask import Blueprint, jsonify, request
from server_utils import get_db_connection
import psycopg2  # נחוץ לטיפול בשגיאות DB ספציפיות

# יצירת Blueprint
# הערה: הנחתי ש-url_prefix='/' נרשם ב-app.py (כפי שנדרש על ידי ה-Vite Proxy Rewrite)
bp = Blueprint("instructors", __name__)


# ----------------------------------------------------------------------
# 1. GET /instructors/<user_id> - שליפת פרופיל של מדריכה ספציפית
# ----------------------------------------------------------------------
@bp.route("/instructors/<int:user_id>", methods=['GET'])
def get_instructor_profile(user_id):
    conn = None
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        row = None

        # נשתמש ב-JOIN לשליפת נתונים מטבלת users ו-instructors
        cur.execute("""
            SELECT u.id, u.full_name, u.phone_number,
                   i.bio, i.location, i.experience_years, i.learning_paths,
                   i.image_url, i.certificate_url
            FROM instructors i
            JOIN users u ON i.user_id = u.id
            WHERE i.user_id = %s
        """, (user_id,))

        row = cur.fetchone()

        if not row:
            return jsonify({"error": "Instructor profile not found"}), 404

        result = {
            "userId": str(row[0]),
            "displayName": row[1],
            "phoneNumber": row[2],
            "bio": row[3] or "",
            "location": row[4] or "",
            "experienceYears": row[5] or 0,
            "learningPaths": row[6] or [],  # PostgreSQL מחזיר מערך Python list
            "imageUrl": row[7] or "https://picsum.photos/400/400",
            "certificateUrl": row[8] or ""
        }

        cur.close()
        conn.close()
        return jsonify(result), 200

    except Exception as e:
        if conn:
            conn.close()
        print(f"ERROR fetching instructor profile: {e}")
        return jsonify({"error": "Failed to fetch instructor profile."}), 500


# ----------------------------------------------------------------------
# 2. PUT /instructors/<user_id> - עדכון פרופיל המדריכה 
# ----------------------------------------------------------------------
@bp.route("/instructors/<int:user_id>", methods=['PUT'])
def update_instructor_profile(user_id):
    data = request.get_json()
    conn = None

    try:
        conn = get_db_connection()
        cur = conn.cursor()

        # 1. עדכון טבלת users (עבור full_name ו-phone_number)
        cur.execute("""
            UPDATE users
            SET full_name = %s, phone_number = %s
            WHERE id = %s
        """, (data.get('displayName'), data.get('phoneNumber'), user_id))

        # 2. עדכון/יצירת רשומה בטבלת instructors (UPSERT)
        # הנתונים נשלחים ישירות כ-Python types (List, int, str), ו-psycopg2 אמור להמיר אותם.
        cur.execute("""
            INSERT INTO instructors (
                user_id, bio, location, experience_years, learning_paths, image_url, certificate_url
            ) VALUES (%s, %s, %s, %s, %s, %s, %s)
            ON CONFLICT (user_id) DO UPDATE SET
                bio = EXCLUDED.bio,
                location = EXCLUDED.location,
                experience_years = EXCLUDED.experience_years,
                learning_paths = EXCLUDED.learning_paths,
                image_url = EXCLUDED.image_url,
                certificate_url = EXCLUDED.certificate_url
        """, (
            user_id,
            data.get('bio'),
            data.get('location'),
            data.get('experienceYears'),
            data.get('learningPaths'),
            data.get('imageUrl'),
            data.get('certificateUrl')
        ))

        conn.commit()  # <-- ביצוע שמירה רק אם שני ה-UPDATE/INSERT עברו בהצלחה
        cur.close()
        conn.close()
        return jsonify({"message": "Instructor profile updated successfully"}), 200

    except psycopg2.Error as e:
        # **במקרה של שגיאת DB (כגון שגיאת המרת TEXT[] או Type mismatch):**
        # 1. בטל את הטרנזקציה (Rollback)
        if conn:
            conn.rollback()
            conn.close()
        # 2. הדפס את השגיאה המדויקת ללוגים של השרת
        print(f"FATAL DB ERROR (Instructor Update): {e}")
        # 3. החזר שגיאת 500 ל-Frontend
        return jsonify({"error": "Database error: Could not save profile. Check data types."}), 500

    except Exception as e:
        # במקרה של שגיאת Python כללית
        if conn:
            conn.close()
        print(f"General Error during instructor update: {e}")
        return jsonify({"error": "Internal server error during update."}), 500


# ----------------------------------------------------------------------
# 3. GET /instructors - שליפת כל המדריכות (לצורך חיפוש)
# ----------------------------------------------------------------------
@bp.route("/instructors", methods=['GET'])
def get_all_instructors():
    conn = None
    try:
        conn = get_db_connection()
        cur = conn.cursor()

        cur.execute("""
            SELECT u.id, u.full_name, u.phone_number,
                   i.bio, i.location, i.experience_years, i.learning_paths,
                   i.image_url, i.certificate_url
            FROM instructors i
            JOIN users u ON i.user_id = u.id
        """)

        rows = cur.fetchall()

        instructors = [{
            "userId": str(r[0]),
            "displayName": r[1],
            "phoneNumber": r[2],
            "bio": r[3] or "",
            "location": r[4] or "",
            "experienceYears": r[5] or 0,
            "learningPaths": r[6] or [],
            "imageUrl": r[7] or "https://picsum.photos/400/400",
            "certificateUrl": r[8] or ""
        } for r in rows]

        cur.close()
        conn.close()
        return jsonify(instructors), 200

    except Exception as e:
        if conn:
            conn.close()
        print(f"ERROR fetching all instructors: {e}")
        return jsonify({"error": "Failed to fetch list of instructors."}), 500