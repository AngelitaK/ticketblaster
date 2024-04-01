from flask import Flask, request, jsonify
from flask_cors import CORS

import os, sys

import requests
from invokes import invoke_http

import pika
import json
import amqp_connection

app = Flask(__name__)
CORS(app)

resale_URL = "http://localhost:5004/list_tickets"

exchangename = "resale_topic" 
exchangetype="topic"

connection = amqp_connection.create_connection() 
channel = connection.channel()

if not amqp_connection.check_exchange(channel, exchangename, exchangetype):
    print("\nCreate the 'Exchange' before running this microservice. \nExiting the program.")
    sys.exit(0) 

# Healthcheck
@app.route("/healthcheck", methods=["GET"])
def healthcheck():
    return jsonify(
        {
            "code": 200,
            "message": "List resale orchestrator is running!"
        }
    )

@app.route("/list_resale", methods=['POST'])
def list_resale():
    if request.is_json:
        try:
            resale = request.get_json()
            print("\nReceived listing information in JSON:", resale)

            result = processResaleListing(resale)
            return jsonify(result), result["code"]

        except Exception as e:
            exc_type, exc_obj, exc_tb = sys.exc_info()
            fname = os.path.split(exc_tb.tb_frame.f_code.co_filename)[1]
            ex_str = str(e) + " at " + str(exc_type) + ": " + fname + ": line " + str(exc_tb.tb_lineno)
            print(ex_str)

            return jsonify({
                "code": 500,
                "message": "list_resale.py internal error: " + ex_str
            }), 500

    return jsonify({
        "code": 400,
        "message": "Invalid JSON input: " + str(request.get_data())
    }), 400


def processResaleListing(resale):
    print('\n-----Invoking resale microservice-----')
    resale_result = invoke_http(resale_URL, method='POST', json=resale)
    print('resale_result:', resale_result)

    code = resale_result["code"]
    message = json.dumps(resale_result)
    if code in range(200, 300):
         print('\n\n-----Publishing the (order info) message with routing_key=resale.info-----')   
         channel.basic_publish(exchange=exchangename, routing_key="resale.info", body=message)    

    print("\nOrder published to RabbitMQ Exchange.\n")

    print('\n\n-----Publishing the (resale notification) message with routing_key=resale.notification-----')
    message = json.dumps(resale_result)
    channel.basic_publish(exchange=exchangename, routing_key="resale.notification", 
        body=message, properties=pika.BasicProperties(delivery_mode = 2))
  
    return {
        "code": 201,
        "data": {
            "resale_result": resale_result,
        }
    }

if __name__ == "__main__":
    print("This is flask " + os.path.basename(__file__) +
          " for placing a resale...")
    app.run(host="0.0.0.0", port=5100, debug=True)