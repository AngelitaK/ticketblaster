import os
import enum
import json
import logging
from dotenv import load_dotenv

from waitress import serve

from flask import Flask, request, jsonify, Response
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from werkzeug.middleware.dispatcher import DispatcherMiddleware

load_dotenv()
app = Flask(__name__)
CORS(app)

logging.basicConfig(
    level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)

username = os.environ.get("MYSQL_USER")
password = os.environ.get("MYSQL_PASS")
server = os.environ.get("MYSQL_SERVER")
db_name = os.environ.get("MYSQL_DB")

app.config[
    "SQLALCHEMY_DATABASE_URI"
] = f"mysql+mysqlconnector://{username}:{password}@{server}/{db_name}"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

app.wsgi_app = DispatcherMiddleware(
    Response("Not Found", status=404), {"/api/v1/resale": app.wsgi_app}
)

db = SQLAlchemy(app)


class ResaleStatus(enum.Enum):
    LISTED = "listed"
    SOLD = "sold"
    CANCELLED = "cancelled"


class PaymentStatus(enum.Enum):
    PENDING = "pending"
    COMPLETED = "completed"
    FAILED = "failed"


# Listing Model
class Listing(db.Model):
    __tablename__ = "listings"

    listing_id = db.Column(db.Integer, primary_key=True)
    event_id = db.Column(db.Integer, nullable=False)
    listing_amount = db.Column(db.Float(7, 2), nullable=False)
    ticket_numbers = db.Column(db.String(255), nullable=False)
    resale_status = db.Column(db.Enum(ResaleStatus))
    payment_status = db.Column(db.Enum(PaymentStatus))
    seller_id = db.Column(db.Integer, nullable=False)
    buyer_id = db.Column(db.Integer, nullable=True)

    def __init__(
        self,
        event_id,
        listing_amount,
        ticket_numbers,
        resale_status,
        payment_status,
        seller_id,
        buyer_id=None,
    ):
        self.event_id = event_id
        self.listing_amount = listing_amount
        self.ticket_numbers = json.dumps(ticket_numbers)
        self.resale_status = ResaleStatus(resale_status).name
        self.payment_status = PaymentStatus(payment_status).name
        self.seller_id = seller_id
        self.buyer_id = buyer_id

    def json(self):
        return {
            "listing_id": self.listing_id,
            "event_id": self.event_id,
            "listing_amount": float(self.listing_amount),
            "ticket_numbers": json.loads(self.ticket_numbers),
            "resale_status": ResaleStatus(self.resale_status).value,
            "payment_status": PaymentStatus(self.payment_status).value,
            "seller_id": self.seller_id,
            "buyer_id": self.buyer_id,
        }


# Healthcheck
@app.route("/healthcheck", methods=["GET"])
def healthcheck():
    app.logger.info("Healthcheck endpoint reached.")
    return jsonify({"code": 200, "message": "Resale service is running!"})


# List tickets for resale
@app.route("/list_tickets", methods=["POST"])
def create_listing():
    app.logger.info("Create listing endpoint reached.")
    data = request.get_json()

    listing = Listing(**data)

    try:
        db.session.add(listing)
        db.session.commit()
    except:
        return jsonify(
            {
                "code": 500,
                "message": "An error occurred while attempting to create the listing.",
            }
        )

    return jsonify({"code": 201, "data": listing.json()}), 201


@app.route("/get_listing/<int:listing_id>", methods=["GET"])
def get_listing(listing_id):
    app.logger.info("Get listing endpoint reached.")
    listing = Listing.query.get(listing_id)
    # listing = db.get_or_404(Listing, listing_id)  TODO: Try except HttpException

    if listing:
        return jsonify({"code": 200, "data": listing.json()})
    return jsonify({"code": 404, "message": "Listing not found."}), 404

# Get all listings
@app.route("/get_all_listings", methods=["GET"])
def get_all_listings():
    app.logger.info("Get all listings endpoint reached.")
    listings = Listing.query.all()

    if len(listings):
        return jsonify(
            {"code": 200, "data": {"listings": [listing.json() for listing in listings]}}
        )
    return jsonify({"code": 404, "message": "There are no listings."}), 404

# Get all listings (All filter by event)
@app.route("/get_listings/<int:event_id>", methods=["GET"])
def get_listing_by_event(event_id):
    app.logger.info("Get listing by event endpoint reached.")
    listings = Listing.query.filter(Listing.event_id == event_id).all()

    if len(listings):
        return jsonify(
            {"code": 200, "data": {"events": [listing.json() for listing in listings]}}
        )
    return (
        jsonify({"code": 404, "message": "There are no listings for this event."}),
        404,
    )


@app.route("/update_resale_status", methods=["PATCH"])
def update_resale_status():
    app.logger.info("Update resale status endpoint reached.")
    try:
        app.logger.debug("0")
        app.logger.debug(request)
        data = request.get_json()
        app.logger.debug(data)
        listing_id = data["listing_id"]
        resale_status = data["resale_status"]
        app.logger.debug("DEBUG: 1")
        listing = Listing.query.filter_by(listing_id=listing_id).first()

        app.logger.debug("DEBUG: 2")
        if listing is None:
            return jsonify(
                {
                    "code": 404,
                    "message": "There is no listing for this event with the provided listing ID.",
                }
            )

        app.logger.debug("DEBUG: 3")
        listing.resale_status = ResaleStatus(resale_status).name
        db.session.commit()
        app.logger.debug("DEBUG: 4")
    except:
        return (
            jsonify(
                {
                    "code": 500,
                    "message": "Error encountered when updating resale status.",
                }
            ),
            500,
        )

    return jsonify({"code": 204, "message": "Resale status updated successfully."})


@app.route("/update_payment_status", methods=["PATCH"])
def update_payment_status():
    app.logger.info("Update payment status endpoint reached.")
    try:
        data = request.get_json()
        listing_id = data["listing_id"]
        payment_status = data["payment_status"]
        if "buyer_id" in data:
            buyer_id = data["buyer_id"]
        else:
            buyer_id = None

        listing = Listing.query.filter_by(listing_id=listing_id).first()

        if listing is None:
            return jsonify(
                {
                    "code": 404,
                    "message": "There is no listing for this event with the provided listing ID.",
                }
            )

        listing.payment_status = PaymentStatus(payment_status).name
        listing.buyer_id = buyer_id
        db.session.commit()
    except:
        return (
            jsonify(
                {
                    "code": 500,
                    "message": "Error encountered when updating payment status.",
                }
            ),
            500,
        )

    return jsonify({"code": 204, "message": "Payment status updated successfully."})


if __name__ == "__main__":
    with app.app_context():
        db.create_all()
    serve(app, host="0.0.0.0", port=5000)
