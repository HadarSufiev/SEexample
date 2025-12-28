from flask import Blueprint, request, jsonify
from server_utils import get_db_connection
import psycopg2

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')
    if not email or not password:
        return jsonify({"message": "Email and password required"}), 400

    try:
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute("SELECT id, full_name, role, phone_number FROM users WHERE email = %s AND password_hash = %s", (email, password))
        user = cur.fetchone()
        if not user:
            return jsonify({"message": "Invalid credentials"}), 401
        user_data = {"id": str(user[0]), "name": user[1], "email": email, "role": user[2], "phoneNumber": user[3]}
        # Add bride's instructor if role is bride
        if user[2] == 'bride':
            cur.execute("SELECT selected_instructor_id FROM brides WHERE user_id = %s", (user[0],))
            res = cur.fetchone()
            if res and res[0]:
                user_data["instructorId"] = str(res[0])
        cur.close()
        conn.close()
        return jsonify(user_data), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')
    name = data.get('name')
    role = data.get('role')
    phone = data.get('phone', '')

    if not all([email, password, name, role]):
        return jsonify({"message": "Missing required fields"}), 400

    bio = data.get('bio')
    location = data.get('location')
    experience_years = data.get('experienceYears')
    learning_paths = data.get('learningPaths')
    image_url = data.get('imageUrl')
    certificate_url = data.get('certificateUrl')

    try:
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute("INSERT INTO users (email,password_hash,role,full_name,phone_number) VALUES (%s,%s,%s,%s,%s) RETURNING id", (email, password, role, name, phone))
        new_user_id = cur.fetchone()[0]
        if role == 'instructor':
            cur.execute("INSERT INTO instructors (user_id,bio,location,experience_years,learning_paths,image_url,certificate_url) VALUES (%s,%s,%s,%s,%s,%s,%s)", (new_user_id,bio,location,experience_years,learning_paths,image_url,certificate_url))
        elif role == 'bride':
            cur.execute("INSERT INTO brides (user_id) VALUES (%s)", (new_user_id,))
        conn.commit()
        cur.close()
        conn.close()
        return jsonify({"id": str(new_user_id), "name": name, "email": email, "role": role, "phone": phone}), 201
    except psycopg2.IntegrityError:
        return jsonify({"message": "Email already exists"}), 409
    except Exception as e:
        return jsonify({"error": str(e)}), 500
