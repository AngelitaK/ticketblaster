import enum
import amqp_connection
import json
import os
import pika
import logging
from dataclasses import dataclass
from flask import Flask, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from trycourier import Courier
from threading import Thread

app = Flask(__name__)
CORS(app)

courier_client = Courier(auth_token="pk_prod_7XSET7TB6FMJYDM0N4897XXZKGT0")

a_queue_name = 'Notification' 

logging.basicConfig(level=logging.INFO, format='%(asctime)s %(levelname)s %(message)s')

def callback(channel, method, properties, body):
    logging.info(f"Raw message body: {body}")
    try:
        message_data = json.loads(body)
        logging.info(f"Decoded JSON message: {message_data}")
        data_section = message_data.get('data')
        if data_section.get('listing_id'):
            listing_id = data_section.get('listing_id')
            email = data_section.get('email')
            if listing_id:
                logging.info(f"Safely extracted listing_id: {listing_id}")
                confirm_listing(message_data,email,listing_id)
            else:
                logging.error("The 'data' section does not contain 'listing_id'.")
        else:
            events_id = data_section.get('events_id')
            email = data_section.get('email')
            if events_id:
                logging.info(f"Safely extracted events_id: {events_id}")
                create_event_notification(email,events_id)
            else:
                logging.error("The 'data' section does not contain 'events_id'.")
    except Exception as e:
        logging.error(f"Exception while processing message: {e}", exc_info=True)

        
def start_consumer():
    print("Starting consumer")
    connection = amqp_connection.create_connection()
    channel = connection.channel()
    channel.queue_bind(exchange='resale_topic', queue='Notification', routing_key='resale.notification')
    channel.queue_declare(queue=a_queue_name, durable=True)
    channel.basic_consume(queue=a_queue_name, on_message_callback=callback, auto_ack=True)
    channel.start_consuming()


 
def confirm_listing(message_data, email, listing_id):
    with app.app_context():
        
        print('confirming')

        resp = courier_client.send_message(
            message={
                "to": {
                    "email": email,
                },
                "content": {
                    "title": "Listing confirmation",
                    "body": f"Your resale ticket with ID {listing_id} has been confirmed.",
                },
                "routing": {
                    "method": "single",
                    "channels": ["email"],
                },
            }
        )
        print("this is" + resp["requestId"])


        return {
            "code": 201,
            "data": message_data,
            "message": "Listing confirmed. Email notification sent.",
        }

def create_event_notification(email, events_id):
    with app.app_context():
        
        print('confirming')

        resp = courier_client.send_message(
            message={
                "to": {
                    "email": email,
                },
                "content": {
                    "title": "Listing confirmation",
                    "body": f"Your event with ID {events_id} has been confirmed.",
                },
                "routing": {
                    "method": "single",
                    "channels": ["email"],
                },
            }
        )
        print("this is " + resp["requestId"])


        return {
            "code": 201,
            
            "message": "Event creation confirmed. Email notification sent.",
        }

    
if __name__ == "__main__":
    print("Starting Flask and RabbitMQ consumer")
    consumer_thread = Thread(target=start_consumer, daemon=True)
    consumer_thread.start()
    app.run(host="0.0.0.0", port=5001, debug=True)

# import enum
# import json
# import os
# from flask import Flask, request, jsonify
# from flask_sqlalchemy import SQLAlchemy
# from flask_cors import CORS
# from trycourier import Courier

# app = Flask(__name__)
# CORS(app)

# app.config[
#     "SQLALCHEMY_DATABASE_URI"
# ] = "mysql+mysqlconnector://root:root@localhost:8889/notification_db"
# # os.environ.get('dbURL')
# app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

# db = SQLAlchemy(app)


# class ResaleStatus(enum.Enum):
#     LISTED = "listed"
#     SOLD = "sold"
#     CANCELLED = "cancelled"


# class PaymentStatus(enum.Enum):
#     PENDING = "pending"
#     COMPLETED = "completed"
#     FAILED = "failed"


# # Listing Model
# class Listing(db.Model):
#     __tablename__ = "listings"

#     listing_id = db.Column(db.Integer, primary_key=True)
#     event_id = db.Column(db.Integer, nullable=False)
#     listing_amount = db.Column(db.Float(7, 2), nullable=False)
#     ticket_numbers = db.Column(db.String(255), nullable=False)
#     resale_status = db.Column(db.Enum(ResaleStatus))
#     payment_status = db.Column(db.Enum(PaymentStatus))
#     seller_id = db.Column(db.Integer, nullable=False)
#     buyer_id = db.Column(db.Integer, nullable=True)

#     def __init__(
#         self,
#         event_id,
#         listing_amount,
#         ticket_numbers,
#         resale_status,
#         payment_status,
#         seller_id,
#         buyer_id,
#     ):
#         self.event_id = event_id
#         self.listing_amount = listing_amount
#         self.ticket_numbers = json.dumps(ticket_numbers)
#         self.resale_status = ResaleStatus(resale_status).name
#         self.payment_status = PaymentStatus(payment_status).name
#         self.seller_id = seller_id
#         self.buyer_id = buyer_id

#     def json(self):
#         return {
#             "listing_id": self.listing_id,
#             "event_id": self.event_id,
#             "listing_amount": float(self.listing_amount),
#             "ticket_numbers": json.loads(self.ticket_numbers),
#             "resale_status": ResaleStatus(self.resale_status).value,
#             "payment_status": PaymentStatus(self.payment_status).value,
#             "seller_id": self.seller_id,
#             "buyer_id": self.buyer_id,
#         }


# class User(db.Model):
#     __tablename__ = "users"

#     id = db.Column(db.Integer, primary_key=True)
#     provider_id = db.Column(db.String(255), nullable=False)
#     name = db.Column(db.String(255), nullable=False)
#     email = db.Column(db.String(100), nullable=False)
#     image_url = db.Column(db.String(255), nullable=False)

#     def __init__(self, provider_id, name, email, image_url):
#         self.provider_id = provider_id
#         self.name = name
#         self.email = email
#         self.image_url = image_url

#     def json(self):
#         return {
#             "user_id": self.user_id,
#             "name": self.name,
#             "email": self.email,
#             "image_url": self.image_url,
#         }


# courier_client = Courier(auth_token="pk_prod_7XSET7TB6FMJYDM0N4897XXZKGT0")


# @app.route(
#     "/notification/<string:booking_id>", methods=["POST"]
# )  # may need to change to amqp
# def confirm_booking(booking_id):
#     notification = Listing.query.get(booking_id)

#     if notification:

#         resp = courier_client.send_message(
#             message={
#                 "to": {
#                     "email": notification.user_email,
#                 },
#                 "content": {
#                     "title": "Booking Confirmation",
#                     "body": f"Hi {notification.user_name}, /n Your resale ticket with ID {booking_id} has been confirmed.",
#                 },
#                 "routing": {
#                     "method": "single",
#                     "channels": ["email"],
#                 },
#             }
#         )
#         print(resp["requestId"])

#         return (
#             jsonify(
#                 {
#                     "code": 201,
#                     "data": notification.json(),
#                     "message": "Booking confirmed. Email notification sent.",
#                 }
#             ),
#             201,
#         )

#     return (
#         jsonify(
#             {
#                 "code": 500,
#                 "data": {"booking_id": booking_id},
#                 "message": "Booking ID not found.",
#             }
#         ),
#         500,
#     )


# @app.route("/notification/listing/<string:booking_id>", methods=["POST"])
# def confirm_listing(booking_id):
#     notification = Notification.query.get(booking_id)

#     if notification:

#         resp = courier_client.send_message(
#             message={
#                 "to": {
#                     "email": notification.user_email,
#                 },
#                 "content": {
#                     "title": "Listing confirmation",
#                     "body": f"Your resale ticket with ID {notification.resale_id} has been confirmed.",
#                 },
#                 "routing": {
#                     "method": "single",
#                     "channels": ["email"],
#                 },
#             }
#         )
#         print(resp["requestId"])

#         return (
#             jsonify(
#                 {
#                     "code": 201,
#                     "data": notification.json(),
#                     "message": "Listing confirmed. Email notification sent.",
#                 }
#             ),
#             201,
#         )

#     return (
#         jsonify(
#             {
#                 "code": 500,
#                 "data": {"resale_id": notification.resale_id},
#                 "message": "Resale ID not found.",
#             }
#         ),
#         500,
#     )


# @app.route("/notification/payment/<int:listing_id>", methods=["POST"])
# def confirm_payment(listing_id):
#     listing = Listing.query.get(listing_id).json()
#     buyer = User.query.get(listing.buyer_id).json()
#     buyer_email = buyer.json().get("email", "")

#     if listing["payment_status"] == PaymentStatus.FAILED:
#         resp = courier_client.send_message(
#             message={
#                 "to": {
#                     "email": buyer_email,
#                 },
#                 "content": {
#                     "title": "Payment Failed",
#                     "body": f"Your resale ticket payment with ID {listing.get('listing_id', '<<error>>')} is failed. Please try again.",
#                 },
#                 "routing": {
#                     "method": "single",
#                     "channels": ["email"],
#                 },
#             }
#         )
#         print(resp["requestId"])

#     if listing["payment_status"] == PaymentStatus.COMPLETED:

#         resp = courier_client.send_message(
#             message={
#                 "to": {
#                     "email": buyer_email,
#                 },
#                 "content": {
#                     "title": "Payment Success",
#                     "body": f"Your resale ticket payment with ID {listing.get('listing_id', '<<error>>')} is successful.",
#                 },
#                 "routing": {
#                     "method": "single",
#                     "channels": ["email"],
#                 },
#             }
#         )
#         print(resp["requestId"])

#         return (
#             jsonify(
#                 {"code": 200, "data": listing.json(), "message": "Payment status sent."}
#             ),
#             200,
#         )

#     return (
#         jsonify(
#             {
#                 "code": 500,
#                 "data": {"resale_id": listing["listing_id"]},
#                 "message": "Payment status not found.",
#             }
#         ),
#         500,
#     )


# if __name__ == "__main__":
#     print(
#         "This is Flask for " + os.path.basename(__file__) + ": manage notifications ..."
#     )
#     app.run(host="0.0.0.0", port=5001, debug=True)
