const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
const { getConnection } = require("../db");
const axios = require("axios");
const MockAdapter = require("axios-mock-adapter");
const mock = new MockAdapter(axios);

//tax rate
const createStripeTaxRate = async () => {
  try {
    const taxRate = await stripe.taxRates.create({
      display_name: "Tax",
      inclusive: false,
      percentage: 1.5,
      country: "SG",
      description: "Tax",
    });
    return taxRate;
  } catch (error) {
    console.error("Error initializing Stripe tax rate:", error);
    throw error;
  }
};

// Function to fetch data from the ticketblaster schema from MySQL
const getPaymentInfo = async (req, res) => {
  try {
    // Get a connection from the pool
    const connection = await getConnection();

    // Execute the query
    const [rows, fields] = await connection.query("SELECT * FROM paymentinfo");
    console.log("SUCCESS: ", rows);

    // Send the fetched data as response
    res.status(200).json({ data: rows });
  } catch (error) {
    console.error("Error fetching payment data: " + error.stack);
    return res.status(500).json({ error: "Error fetching payment data" });
  }
};

// Function to fetch data from the ticketblaster schema from MySQL
const getStripeAccounts = async (req, res) => {
  try {
    // Get a connection from the pool
    const connection = await getConnection();

    // Execute the query
    const [rows, fields] = await connection.query(
      "SELECT * FROM stripe_account"
    );
    console.log("SUCCESS: ", rows);

    // Send the fetched data as response
    res.status(200).json({ data: rows });
  } catch (error) {
    console.error("Error fetching payment data: " + error.stack);
    return res.status(500).json({ error: "Error fetching payment data" });
  }
};

// Function to create a Stripe Connect Express account for user to receive money [FOR C2C ONLY]
const createStripeAccount = async (data) => {
  try {
    console.log("Data received from frontend: ", data);
    console.log("User ID: ", data.user_id);
    
    //must check if they have a stripe acc
    const connection = await getConnection();

    const [existingStripeAccountRows] = await connection.execute(
      "SELECT stripe_id FROM stripe_account WHERE user_id = ?",
      [data.user_id]
    );
    const existingStripeAccount = existingStripeAccountRows[0]?.stripe_id;

    if (existingStripeAccount) {
      console.log("User already has a Stripe account:", existingStripeAccount);
      return { stripeId: existingStripeAccount };
    }

    const account = await stripe.accounts.create({
      type: "express",
    });

    // Create an account link for onboarding
    const accountLink = await stripe.accountLinks.create({
      account: account.id,
      refresh_url: "http://localhost:3000/payment",
      return_url: "http://localhost:3000/payment",
      type: "account_onboarding",
    });

    console.log("Account Link URL: ", accountLink.url);
    console.log(account.id);

    //insert new stripe id into stripe_account
    const query =
      "INSERT INTO stripe_account (user_id, stripe_id) VALUES (?, ?)";
    const [insertResult, insertFields] = await connection.execute(query, [
      data.user_id,
      account.id,
    ]);
    console.log("Insert Result:", insertResult);
    console.log("Insert Fields:", insertFields);

    return { url: accountLink.url, id: account.id };
  } catch (error) {
    console.error("Error creating Stripe Connect Express account:", error);
    throw error;
  }
};

// Example usage: Call this function when a user signs up or when they choose to connect their Stripe account
const stripeSignUp = async (req, res) => {
  try {
    const { data } = req.body;
    console.log(data);
    const { url, id } = await createStripeAccount(data);
    res.status(200).json({ url: url, id: id });
  } catch (error) {
    console.error("Error during signup: ");
    res.status(500).json({ error });
  }
};

//To check for payment intent success, cancelled and failed
const webhook = async (req, res) => {
  console.log("webhook called");

  const event = req.body;
  console.log(event);

  let paymentIntent;
  let paymentNotification;
  let status;

  // Handle the event
  switch (event.type) {
    case "payment_intent.succeeded":
      paymentIntent = event.data.object;
      console.log("Payment Successful!");
      status = "COMPLETED";

      paymentNotification = {
        type: "payment_success",
        paymentIntent,
      };
      break;

    case "payment_intent.payment_failed":
      paymentIntent = event.data.object;
      console.log("Payment Failed!");
      status = "FAILED";

      paymentNotification = {
        type: "payment_failed",
        paymentIntent,
      };
      break;

    case "payment_intent.processing":
      paymentIntent = event.data.object;
      console.log("Payment still processing!");
      status = "PENDING";

      paymentNotification = {
        type: "payment_processing",
        paymentIntent,
      };
      break;

    case "payment_intent.canceled":
      paymentIntent = event.data.object;
      console.log("Payment cancelled!");
      status = "CANCELLED";

      paymentNotification = {
        type: "payment_canceled",
        paymentIntent,
      };
      break;

    case "payment_method.attached":
      const paymentMethod = event.data.object;
      break;

    default:
      console.log("Unhandled event type: " + event.type);
  }

  // // Get the latest payment_log_id from the PaymentInfo table
  // const connection = await getConnection();
  // const [latestPaymentIdRows] = await connection.query(
  //   "SELECT MAX(payment_id) AS maxPaymentLogId FROM paymentinfo"
  // );
  // const latestPaymentId = latestPaymentIdRows[0].maxPaymentLogId;
  // console.log("latest id: " + latestPaymentId);
  // const updateQuery = "UPDATE paymentinfo SET status = ? WHERE payment_id = ?";
  // await connection.execute(updateQuery, [status, latestPaymentId]);

  // // Retrieve transaction type from the PaymentInfo table
  // const [transactionTypeRows] = await connection.query("SELECT transaction_type FROM paymentinfo WHERE payment_id = ?", [latestPaymentId]);
  // const transactionType = transactionTypeRows[0]?.transaction_type;

  // if(status == "COMPLETED" || status == "FAILED"){
  //   // Send payment status message to orchestrator
  const paymentDetails = {
    paymentId: event.data.object.id,
    status: status,
  };
  //   if(transactionType == "B2C"){
  //   }
  //   else{
  //   }
  // }
  await sendPaymentStatusMessageBooking(paymentDetails);
  await sendPaymentStatusMessageResale(paymentDetails);

  // Return a response to acknowledge receipt of the event
  res.json({ received: true });
};

const processStripePaymentB2C = async (req, res) => {
  try {
    const { data } = req.body;
    const checkoutTickets = data.data; //checkoutTickets is the array of json data

    //create stripe product to push into stripe
    const products = [];
    var totalAmt = 0;

    for (const ticket of checkoutTickets) {
      console.log("single ticket ");
      console.log(ticket);

      const price = parseFloat(ticket.payment_amount);
      const eventName = ticket.event_name + " Ticket";

      const product = await stripe.products.create({
        name: eventName,
      });

      console.log("product ");
      console.log(product);

      const priceInCents = Math.round(price * 100);
      totalAmt += priceInCents;

      const priceStripe = await stripe.prices.create({
        product: product.id,
        unit_amount: priceInCents,
        currency: "sgd",
      });
      products.push({ product, priceStripe }); //push the product(ticket) to stripe
    }

    console.log("totalamt: " + totalAmt);

    const taxRate = await createStripeTaxRate();
    console.log("Tax Rate ID:", taxRate.id);

    const lineItems = products.map((item) => ({
      price: item.priceStripe.id,
      quantity: 1,
      tax_rates: [taxRate.id],
    }));
    console.log("lineitems");
    console.log(lineItems);

    //create session to connect to stripe
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: lineItems,
      success_url: "http://localhost:3000/payment",
      cancel_url: "http://localhost:3000/payment",
    });
    console.log(session.url);

    //get buyer id
    const buyerID = checkoutTickets.map((ticket) => ticket.user_id);
    console.log("buyer acc id " + buyerID[0]);
    //get booking id
    const bookingID = checkoutTickets.map((ticket) => ticket.booking_id);
    console.log("booking id " + bookingID[0]);

    // //insert to mysql
    // const connection = await getConnection();
    // const query =
    //   "INSERT INTO ticketblaster.paymentinfo (booking_id, buyer_id, amount, transaction_type, `status`) VALUES (?, ?, ?, ?, ?)";
    // const booking_id = bookingID[0];
    // const buyer_id = buyerID[0];
    // const amount = totalAmt / 100.0;
    // const type = "B2C";
    // const status = "PENDING";

    // // Execute the query
    // const [insertResult, insertFields] = await connection.execute(query, [
    //   booking_id,
    //   buyer_id,
    //   amount,
    //   type,
    //   status,
    // ]);
    // console.log("Insert Result:", insertResult);
    // console.log("Insert Fields:", insertFields);

    const responseData = {
      status: "success",
      message: "Transaction successful",
      sessionUrl: session.url,
      sessionId: session.id,
    };

    return res.json(responseData);
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: "error", message: "Internal server error" });
  }
};

const processStripePaymentC2C = async (req, res) => {
  try {
    const { data } = req.body;
    const checkoutTicket = data.data; //checkoutTickets is the array of json data
    console.log(checkoutTicket);

    //create stripe product to push into stripe
    const products = [];

    const price = parseFloat(checkoutTicket.payment_amount);
    const eventName = checkoutTicket.event_name + " Ticket";

    const product = await stripe.products.create({
      name: eventName,
    });

    console.log("product ");
    console.log(product);

    const priceInCents = Math.round(price * 100);

    const priceStripe = await stripe.prices.create({
      product: product.id,
      unit_amount: priceInCents,
      currency: "sgd",
    });
    products.push({ product, priceStripe }); //push the product(ticket) to stripe

    const taxRate = await createStripeTaxRate();
    console.log("Tax Rate ID:", taxRate.id);

    const lineItems = products.map((item) => ({
      price: item.priceStripe.id,
      quantity: 1,
      tax_rates: [taxRate.id],
    }));
    console.log("lineitems");
    console.log(lineItems);

    const sellerID = checkoutTicket.seller_id;
    console.log(sellerID);

    const buyerID = checkoutTicket.user_id;
    console.log("buyer acc id " + buyerID);

    //get seller stripe account id from stripe_account table
    const connection = await getConnection();
    const [sellerRow] = await connection.execute(
      "SELECT stripe_id FROM stripe_account WHERE user_id = ?",
      [checkoutTicket.seller_id]
    );

    // Seller's stripe_id not found
    if (!sellerRow || !sellerRow[0]) {
      return res
        .status(404)
        .json({ status: "error", message: "Seller not found" });
    }
    const sellerStripeId = sellerRow[0].stripe_id;
    console.log(sellerStripeId);

    //create session to connect to stripe
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: lineItems,
      payment_intent_data: {
        application_fee_amount: 300,
        transfer_data: {
          destination: sellerStripeId,
        },
      },
      success_url: "http://localhost:3000/payment",
      cancel_url: "http://localhost:3000/payment",
    });
    console.log(session.url);

    // //insert to mysql
    // const query =
    //   "INSERT INTO ticketblaster.paymentinfo (listing_id, buyer_id, seller_id, amount, transaction_type, `status`) VALUES (?, ?, ?, ?, ?, ?)";
    // const type = "C2C";
    // const status = "PENDING";
    // // Execute the query
    // const [insertResult, insertFields] = await connection.execute(query, [
    //   checkoutTicket.listing_id,
    //   buyerID,
    //   sellerID,
    //   price,
    //   type,
    //   status,
    // ]);
    // console.log("Insert Result:", insertResult);
    // console.log("Insert Fields:", insertFields);

    const responseData = {
      status: "success",
      message: "Payment successful",
      sessionUrl: session.url,
      sessionId: session.id,
    };
    return res.json(responseData);
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: "error", message: "Internal server error" });
  }
};

const sendPaymentStatusMessageBooking = async (paymentDetails) => {
  try {
    console.log("booking orch hit");
    console.log(paymentDetails);

    //mock
    mock.onPost("http://orchestrator-url.com/api/payment/success").reply(200, {
      success: true,
      data: paymentDetails,
    });
    // Send the request (this won't actually send a real request, but will be intercepted by the mock)
    const responseFake = await axios.post(
      "http://orchestrator-url.com/api/payment/success",
      paymentDetails
    );
    console.log("Message sent to orchestrator:", responseFake.data);

    // //real one
    // const orchestratorEndpoint = 'http://orchestrator-url.com/api/payment/success';
    // const response = await axios.post(orchestratorEndpoint, paymentDetails);
    // console.log('Message sent to booking orchestrator:', response.data);
  } catch (error) {
    console.error("Error sending message to orchestrator:", error.message);
  }
};

const sendPaymentStatusMessageResale = async (paymentDetails) => {
  try {
    console.log("resale orch hit");
    console.log(paymentDetails);

    //mock
    mock.onPost("http://orchestrator-url.com/api/payment/success").reply(200, {
      success: true,
      data: paymentDetails,
    });
    // Send the request (this won't actually send a real request, but will be intercepted by the mock)
    const responseFake = await axios.post(
      "http://orchestrator-url.com/api/payment/success",
      paymentDetails
    );
    console.log("Message sent to orchestrator:", responseFake.data);

    // //real one
    // const orchestratorEndpoint = 'http://orchestrator-url.com/api/payment/success';
    // const response = await axios.post(orchestratorEndpoint, paymentDetails);
    // console.log('Message sent to booking orchestrator:', response.data);
  } catch (error) {
    console.error("Error sending message to orchestrator:", error.message);
  }
};

module.exports = {
  getPaymentInfo,
  getStripeAccounts,
  processStripePaymentC2C,
  processStripePaymentB2C,
  stripeSignUp,
  webhook,
  sendPaymentStatusMessageBooking,
  sendPaymentStatusMessageResale,
};
