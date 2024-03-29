1. User confirms purchase of resale ticket.
2. Client calls "/api/v1/resale_orchestrator/payment/<int:listing_id>".
    At the same time, it passes the user_id and listing_id to the purchase
    resale ticket orchestrator for processing.
3. When resale orchestrator receives request from client, it calls "/api
    /v1/resale/get_listing/<int:listing_id>" to retrieve the listing details
    in JSON format.
4. The orchestrator extracts the amount that needs to be paid, then it calls
    "/api/v1/payment/get_stripe_account/buy/<int:user_id>" to get the user's
    consumer stripe account.
5. The orchestrator calls "/api/v1/payment/make_payment" with the user's
    account id to request a payment from the user. The payment microservice
    should then redirect the user to the stripe webpage to complete the
    payment before the user is redirected back to our platform.
6. If the payment is successful, the orchestrator sends a message to the AMQP
    broker to send a notification to the user, otherwise, no notification is
    sent and the process ends with returning a status 500 to the client.
7. The orchestrator calls "/api/v1/resale/update_resale_status" and "/api/v1
    /resale/update_payment_status" with the listing_id to update the status
    of the sale.
8. The orchestrator calls "/api/v1/event/update_ticket_owner" with the event
    id and ticket ids to update the ticket owners. Booking shall be left
    untouched in this case as it does not determine which user ultimately gets
    to use the ticket.
9. The orchestrator returns with a status 200 to the client.

NOTE: Logs are collected with each API/AMQP call.
