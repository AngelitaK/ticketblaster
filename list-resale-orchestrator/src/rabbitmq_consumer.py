# import pika
# import amqp_connection  # Ensure this module is accessible

# a_queue_name = 'Notification'

# def callback(channel, method, properties, body):
#     print("\nReceived message from queue:", a_queue_name)
#     # Add your message processing logic here

# def receiveNotification():
#     try:
#         print("Notification: Getting Connection")
#         connection = amqp_connection.create_connection()  # get the connection to the broker
#         print("Notification: Connection established successfully")
#         channel = connection.channel()

#         # Ensure the queue exists
#         channel.queue_declare(queue=a_queue_name, durable=True)

#         # set up a consumer and start to wait for coming messages
#         channel.basic_consume(queue=a_queue_name, on_message_callback=callback, auto_ack=True)
#         print('Consuming from queue:', a_queue_name)
#         channel.start_consuming()  # an implicit loop waiting to receive messages
    
#     except pika.exceptions.AMQPError as e:
#         print(f"Failed to connect: {e}")

#     except KeyboardInterrupt:
#         print("Program interrupted") 

# if __name__ == '__main__':
#     receiveNotification()
