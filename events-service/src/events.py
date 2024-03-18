import os

from flask import Flask, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from datetime import datetime

app = Flask(__name__)
CORS(app)

username = os.environ.get('MYSQL_USER')
password = os.environ.get('MYSQL_PASS')
server = os.environ.get('MYSQL_SERVER')
db_name = os.environ.get('MYSQL_DB')

app.config['SQLALCHEMY_DATABASE_URI'] = f'mysql+mysqlconnector://{username}:{password}@{server}/{db_name}'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)

# Ticket Model
class Ticket(db.Model):
    __tablename__ = 'tickets'

    ticket_id = db.Column(db.Integer, primary_key=True)
    ticket_type = db.Column(db.String(50), nullable=False)
    price = db.Column(db.Float, nullable=False)
    availability = db.Column(db.Integer, nullable=False)
    event_id = db.Column(db.Integer, db.ForeignKey('events.event_id'), nullable=False)
    event = db.relationship('Event', backref=db.backref('tickets', lazy=True))

    def __init__(self, ticket_type, price, availability, event_id):
        self.ticket_type = ticket_type
        self.price = price
        self.availability = availability
        self.event_id = event_id

    def json(self):
        return {
            "ticket_id": self.ticket_id,
            "ticket_type": self.ticket_type,
            "price": self.price,
            "availability": self.availability,
            "event_id": self.event_id
        }

# Event Model
class Event(db.Model):
    __tablename__ = 'events'

    event_id = db.Column(db.Integer, primary_key=True)
    event_name = db.Column(db.String(64), nullable=False)
    event_datetime = db.Column(db.DateTime, nullable=False, default=datetime.now, onupdate=datetime.now)
    event_details = db.Column(db.String(64), nullable=False)
    event_location = db.Column(db.String(64), nullable=False)

    def __init__(self, event_name, event_datetime, event_details, event_location):
        self.event_name = event_name
        self.event_datetime = event_datetime
        self.event_details = event_details
        self.event_location = event_location

    def json(self):
        return {
            "event_id": self.event_id,
            "event_name": self.event_name,
            "event_datetime": self.event_datetime.isoformat(),
            "event_details": self.event_details,
            "event_location": self.event_location,
            "tickets": [ticket.json() for ticket in self.tickets]
        }

# CRUD operations for Ticket
@app.route("/tickets", methods=['GET'])
def get_all_tickets():
    tickets = Ticket.query.all()

    if len(tickets):
        return jsonify(
            {
                "code": 200,
                "data": {
                    "tickets": [ticket.json() for ticket in tickets]
                }
            }
        )
    return jsonify(
        {
            "code": 404,
            "message": "There are no tickets."
        }
    ), 404

@app.route("/tickets/<int:ticket_id>", methods=['GET'])
def find_ticket_by_id(ticket_id):
    ticket = Ticket.query.get(ticket_id)

    if ticket:
        return jsonify(
            {
                "code": 200,
                "data": ticket.json()
            }
        )
    return jsonify(
        {
            "code": 404,
            "message": "Ticket not found."
        }
    ), 404

@app.route("/tickets", methods=['POST'])
def create_ticket():
    data = request.get_json()
    ticket = Ticket(**data)

    try:
        db.session.add(ticket)
        db.session.commit()
    except:
        return jsonify(
            {
                "code": 500,
                "message": "An error occurred creating the ticket."
            }
        ), 500

    return jsonify(
        {
            "code": 201,
            "data": ticket.json()
        }
    ), 201

# CRUD operations for Event
@app.route("/events", methods=['GET'])
def get_all_events():
    events = Event.query.all()

    if len(events):
        return jsonify(
            {
                "code": 200,
                "data": {
                    "events": [event.json() for event in events]
                }
            }
        )
    return jsonify(
        {
            "code": 404,
            "message": "There are no events."
        }
    ), 404

@app.route("/events/<int:event_id>", methods=['GET'])
def find_event_by_id(event_id):
    event = Event.query.get(event_id)

    if event:
        return jsonify(
            {
                "code": 200,
                "data": event.json()
            }
        )
    return jsonify(
        {
            "code": 404,
            "message": "Event not found."
        }
    ), 404

@app.route("/events", methods=['POST'])
def create_event():
    data = request.get_json()
    event = Event(**data)

    try:
        db.session.add(event)
        db.session.commit()
    except:
        return jsonify(
            {
                "code": 500,
                "message": "An error occurred creating the event."
            }
        ), 500

    return jsonify(
        {
            "code": 201,
            "data": event.json()
        }
    ), 201

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(host='0.0.0.0', port=5000, debug=True)
