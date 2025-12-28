from flask import Blueprint, request, jsonify
from server_utils import get_db_connection

ratings_bp = Blueprint('ratings', __name__)

@ratings_bp.route('/ratings', methods=['POST'])
def add_rating():
    data = request.get_json()
    required_fields = ['instructorId', 'brideId', 'ratings', 'review']
    if not all(k in data for k in required_fields):
        return jsonify({"error": "Missing fields"}), 400
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        r = data['ratings']
        cur.execute("""INSERT INTO instructor_ratings (instructor_id,bride_id,bride_name,rating_professionalism,rating_availability,rating_attitude,rating_content,rating_satisfaction,review_text)
                       VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s) RETURNING id""",
                    (int(data['instructorId']), int(data['brideId']), data.get('brideName','Anonymous'),
                     r.get('professionalism',0), r.get('availability',0), r.get('attitude',0),
                     r.get('content',0), r.get('satisfaction',0), data['review']))
        new_id = cur.fetchone()[0]
        conn.commit()
        cur.close()
        conn.close()
        return jsonify({"message": "Rating submitted successfully", "id": new_id}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@ratings_bp.route('/ratings/instructor/<instructor_id>', methods=['GET'])
def get_instructor_ratings(instructor_id):
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute("""SELECT bride_name,rating_satisfaction,review_text,created_at,
                       (rating_professionalism+rating_availability+rating_attitude+rating_content+rating_satisfaction)/5.0 as avg_score
                       FROM instructor_ratings WHERE instructor_id=%s ORDER BY created_at DESC""",(int(instructor_id),))
        rows = cur.fetchall()
        reviews = [{"brideName": r[0],"satisfaction": r[1],"text": r[2],"date": r[3].strftime('%Y-%m-%d'),"average": float(r[4])} for r in rows]
        cur.close()
        conn.close()
        return jsonify(reviews), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@ratings_bp.route('/ratings/summary', methods=['GET'])
def get_ratings_summary():
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute("""SELECT instructor_id, COUNT(*) as count, AVG((rating_professionalism+rating_availability+rating_attitude+rating_content+rating_satisfaction)/5.0) as overall_avg
                       FROM instructor_ratings GROUP BY instructor_id""")
        rows = cur.fetchall()
        summary = {str(r[0]):{"count":r[1],"average":float(r[2])} for r in rows}
        cur.close()
        conn.close()
        return jsonify(summary), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500
