from flask import Blueprint, request, jsonify
from server_utils import get_db_connection

brides_bp = Blueprint('brides', __name__)

@brides_bp.route('/brides', methods=['GET'])
def get_brides():
    instructor_id = request.args.get('instructorId')
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        if instructor_id:
            cur.execute("SELECT u.id,u.full_name,u.email,u.phone_number,b.wedding_date FROM brides b JOIN users u ON b.user_id=u.id WHERE b.selected_instructor_id=%s", (instructor_id,))
        else:
            cur.execute("SELECT u.id,u.full_name,u.email,u.phone_number,b.wedding_date FROM brides b JOIN users u ON b.user_id=u.id")
        rows = cur.fetchall()
        brides = [{"id": str(r[0]), "name": r[1], "email": r[2], "phoneNumber": r[3], "weddingDate": r[4].strftime('%Y-%m-%d') if r[4] else None, "role":"bride"} for r in rows]
        cur.close()
        conn.close()
        return jsonify(brides), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@brides_bp.route('/brides/<int:user_id>', methods=['PUT'])
def update_bride_profile(user_id):
    data = request.get_json()
    instructor_id = data.get('instructorId')
    wedding_date = data.get('weddingDate')
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        updates = []
        params = []
        if 'instructorId' in data:
            updates.append("selected_instructor_id=%s")
            params.append(instructor_id)
        if 'weddingDate' in data:
            updates.append("wedding_date=%s")
            params.append(wedding_date)
        if not updates:
            return jsonify({"message": "No data to update"}), 400
        params.append(user_id)
        cur.execute(f"UPDATE brides SET {', '.join(updates)} WHERE user_id=%s", tuple(params))
        conn.commit()
        cur.close()
        conn.close()
        return jsonify({"message": "Bride updated successfully"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500
