import os
from flask import Flask, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from trycourier import Courier

app = Flask(__name__)
CORS(app)

app.config['SQLALCHEMY_DATABASE_URI'] = 'mysql+mysqlconnector://root:root@localhost:8889/notification_db'
# os.environ.get('dbURL')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)

class Notification(db.Model):
    __tablename__ = 'notification'

    booking_id = db.Column(db.String(255), primary_key=True)
    user_email = db.Column(db.String(255), nullable=False)
    user_name = db.Column(db.String(255), nullable=False)
    payment_status = db.Column(db.String(50), default="Pending")
    resale_id = db.Column(db.String(50), nullable=False)  # Define resale_id attribute

    def __init__(self, booking_id, user_email, user_name, resale_id):
        self.booking_id = booking_id
        self.user_email = user_email
        self.user_name = user_name
        self.resale_id = resale_id

    def json(self):
        return {
            "booking_id": self.booking_id,
            "user_email": self.user_email,
            "user_name": self.user_name,
            "payment_status": self.payment_status,
            "resale_id": self.resale_id
        }

courier_client = Courier(auth_token="pk_prod_7XSET7TB6FMJYDM0N4897XXZKGT0")


@app.route("/notification/<string:booking_id>", methods=['POST'])
def confirm_booking(booking_id):
    notification = Notification.query.get(booking_id)

    if notification:
           
        resp = courier_client.send_message(
            message={
                "to": {
                    "email": notification.user_email,
                },
                "content": {
                    "title": "Booking Confirmation",
                    "body": f"Hi {notification.user_name}, /n Your resale ticket with ID {booking_id} has been confirmed.",
                },
                "routing": {
                    "method": "single",
                    "channels": ["email"],
                },
            }
        )
        print(resp['requestId'])

        return jsonify(
            {
                "code": 201,
                "data": notification.json(),
                "message": "Booking confirmed. Email notification sent."
            }
        ), 201

    return jsonify(
        {
            "code": 500,
            "data": {
                "booking_id": booking_id
            },
            "message": "Booking ID not found."
        }
    ), 500

@app.route("/notification/listing/<string:booking_id>", methods=['POST'])
def confirm_listing(booking_id):
    notification = Notification.query.get(booking_id)

    if notification:
           
        resp = courier_client.send_message(
            message={
                "to": {
                    "email": notification.user_email,
                },
                "content": {
                    "title": "Listing confirmation",
                    "body": f"Your resale ticket with ID {notification.resale_id} has been confirmed.",
                },
                "routing": {
                    "method": "single",
                    "channels": ["email"],
                },
            }
        )
        print(resp['requestId'])

        return jsonify(
            {
                "code": 201,
                "data": notification.json(),
                "message": "Listing confirmed. Email notification sent."
            }
        ), 201

    return jsonify(
        {
            "code": 500,
            "data": {
                "resale_id": notification.resale_id
            },
            "message": "Resale ID not found."
        }
    ), 500


@app.route("/notification/payment/<string:booking_id>", methods=['POST'])
def confirm_payment(booking_id):
    notification = Notification.query.get(booking_id)

    if notification.payment_status == 'Failed':
           
        resp = courier_client.send_message(
            message={
                "to": {
                    "email": notification.user_email,
                },
                "content": {
                    "title": "Payment Failed",
                    "body": f"Your resale ticket payment with ID {notification.resale_id} is failed. Please try again.",
                },
                "routing": {
                    "method": "single",
                    "channels": ["email"],
                },
            }
        )
        print(resp['requestId'])
    
    if notification.payment_status == 'Success':
           
        resp = courier_client.send_message(
            message={
                "to": {
                    "email": notification.user_email,
                },
                "content": {
                    "title": "Payment Success",
                    "body": f"Your resale ticket payment with ID {notification.resale_id} is successful.",
                },
                "routing": {
                    "method": "single",
                    "channels": ["email"],
                },
            }
        )
        print(resp['requestId'])

        return jsonify(
            {
                "code": 201,
                "data": notification.json(),
                "message": "Payement status sent."
            }
        ), 201

    return jsonify(
        {
            "code": 500,
            "data": {
                "resale_id": notification.resale_id
            },
            "message": "Payment status not found."
        }
    ), 500



if __name__ == '__main__':
    print("This is Flask for " + os.path.basename(__file__) + ": manage notifications ...")
    app.run(host='0.0.0.0', port=5001, debug=True)
