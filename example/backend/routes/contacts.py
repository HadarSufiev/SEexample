from flask import Blueprint, request, jsonify
from server_utils import get_db_connection, producer, KAFKA_TOPIC
import json

contacts_bp = Blueprint('contacts', __name__)

@contacts_bp.route('/contacts', methods=['POST'])
def add_contact():
    data = request.get_json()
    name = data.get('name')
    email = data.get('email')
    phone = data.get('phone')
    description = data.get('description')

    if not name or not email:
        return jsonify({"message": "Name and Email are required."}), 400

    try:
        conn = get_db_connection()
        cur = conn.cursor()
        sql = """
            INSERT INTO contacts (contactname, contactemail, contactphone, contactdescription)
            VALUES (%s, %s, %s, %s)
            RETURNING contactnum;
        """
        cur.execute(sql, (name, email, phone, description))
        new_contact_num = cur.fetchone()[0]
        conn.commit()
        cur.close()
        conn.close()
    except Exception as e:
        return jsonify({"message": "Database insertion failed.", "error": str(e)}), 500

    # Kafka
    if producer:
        kafka_payload = {"name": name, "email": email, "phone": phone, "description": description}
        try:
            producer.send(KAFKA_TOPIC, kafka_payload)
            producer.flush()
        except Exception as e:
            print(f"Kafka Error: {e}")

    return jsonify({"message": "Contact saved and request sent to Kafka.", "ContactNum": new_contact_num, "name": name}), 201
