from kafka import KafkaProducer
import json
from config import KAFKA_BROKER, KAFKA_TOPIC

try:
    producer = KafkaProducer(
        bootstrap_servers=[KAFKA_BROKER],
        value_serializer=lambda v: json.dumps(v).encode("utf-8")
    )
except Exception as e:
    print("Kafka ERROR:", e)
    producer = None

def send_kafka_message(data: dict):
    if not producer:
        print("Kafka disabled.")
        return

    try:
        producer.send(KAFKA_TOPIC, data)
        producer.flush()
        print("Kafka message sent.")
    except Exception as e:
        print("Kafka Error:", e)
