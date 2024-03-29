const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
const { getConnection } = require("../db");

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

// Function to create a Stripe Connect Express account for user to receive money [FOR C2C ONLY]
const createStripeAccount = async () => {
  try {
    console.log("test working");
    const account = await stripe.accounts.create({
      type: "express",
    });

    // Create an account link for onboarding
    const accountLink = await stripe.accountLinks.create({
      account: account.id,
      refresh_url: "http://localhost:5173/payment",
      return_url: "http://localhost:5173/payment",
      type: "account_onboarding",
    });

    console.log("Account Link URL: ", accountLink.url);
    console.log(account.id);

    return { url: accountLink.url, id: account.id };
  } catch (error) {
    console.error("Error creating Stripe Connect Express account:", error);
    throw error;
  }
};

// Example usage: Call this function when a user signs up or when they choose to connect their Stripe account
const stripeSignUp = async (req, res) => {
  try {
    console.log("test signup");

    const { url, id } = await createStripeAccount();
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
      status = "Succeeded";

      paymentNotification = {
        type: "payment_success",
        paymentIntent,
      };
      break;

    case "payment_intent.payment_failed":
      paymentIntent = event.data.object;
      console.log("Payment Failed!");
      status = "Failed";

      paymentNotification = {
        type: "payment_failed",
        paymentIntent,
      };
      break;

    case "payment_intent.processing":
      paymentIntent = event.data.object;
      console.log("Payment still processing!");
      status = "Processing";

      paymentNotification = {
        type: "payment_processing",
        paymentIntent,
      };
      break;

    case "payment_method.attached":
      const paymentMethod = event.data.object;
      break;

    default:
      console.log("Unhandled event type: " + event.type);
  }

  console.log("stat " + status);

  // Get the latest payment_log_id from the PaymentInfo table
  const connection = await getConnection();
  const [latestPaymentIdRows] = await connection.query("SELECT MAX(payment_log_id) AS maxPaymentLogId FROM paymentinfo");
  const latestPaymentLogId = latestPaymentIdRows[0].maxPaymentLogId;
  console.log("latest id: "+latestPaymentLogId);
  const updateQuery = "UPDATE paymentinfo SET status = ? WHERE payment_log_id = ?";
  await connection.execute(updateQuery, [status, latestPaymentLogId]);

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

      const type = ticket.ticket_type;
      const price = parseFloat(ticket.price);
      const eventName = ticket.event_name;
      const name = eventName + " " + type + " Ticket";

      const product = await stripe.products.create({
        name: name,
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
    console.log(session.id);

    const buyerID = checkoutTickets.map((ticket) => ticket.account_id);
    console.log("buyer acc id " + buyerID[0]);

    //insert to mysql
    const connection = await getConnection();
    const [rows] = await connection.query(
      "SELECT * FROM ticketblaster.paymentinfo"
    );
    console.log("SUCCESS: ", rows);

    const query =
      "INSERT INTO ticketblaster.paymentinfo (buyer_account_id, amount, purchase_type) VALUES (?, ?, ?)";
    const buyerAccountId = buyerID[0];
    const amount = totalAmt / 100.0;
    const purchaseType = "B2C";

    // Execute the query
    const [insertResult, insertFields] = await connection.execute(query, [
      buyerAccountId,
      amount,
      purchaseType,
    ]);
    console.log("Insert Result:", insertResult);
    console.log("Insert Fields:", insertFields);

    const responseData = {
      status: "success",
      message: "Payment successful",
      sessionUrl: session.url,
      sessionId: session.id,
    };

    return res.json(responseData);
  } catch (error) {
    console.error(error);
    // // Refund process for errors
    // const refund = await stripe.refunds.create({
    //   payment_intent: paymentIntent.id, // Make sure paymentIntent is defined
    // });
    res.status(500).json({ status: "error", message: "Internal server error" });
  }
};

const processStripePaymentC2C = async (req, res) => {
  try {
    const { data } = req.body;
    const checkoutTickets = data.data; //checkoutTickets is the array of json data

    //create stripe product to push into stripe
    const products = [];
    var totalAmt = 0;

    for (const ticket of checkoutTickets) {
      console.log("single ticket ");
      console.log(ticket);

      const type = ticket.ticket_type;
      const price = parseFloat(ticket.price);
      const eventName = ticket.event_name;
      const name = eventName + " " + type + " Ticket";

      const product = await stripe.products.create({
        name: name,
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
    console.log(session.id);

    const buyerID = checkoutTickets.map((ticket) => ticket.account_id);
    console.log("buyer acc id " + buyerID[0]);

    //insert to mysql
    const connection = await getConnection();
    const [rows] = await connection.query(
      "SELECT * FROM ticketblaster.paymentinfo"
    );
    console.log("SUCCESS: ", rows);

    const query =
      "INSERT INTO ticketblaster.paymentinfo (buyer_account_id, amount, purchase_type, `status`) VALUES (?, ?, ?, ?)";
    const buyerAccountId = buyerID[0];
    const amount = totalAmt / 100.0;
    const purchaseType = "B2C";

    // Execute the query
    // await connection.execute(query, [buyerAccountId, amount, purchaseType]);
    const [insertResult, insertFields] = await connection.execute(query, [
      buyerAccountId,
      amount,
      purchaseType,
      NULL,
    ]);
    console.log("Insert Result:", insertResult);
    console.log("Insert Fields:", insertFields);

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

module.exports = {
  processStripePaymentC2C,
  processStripePaymentB2C,
  getPaymentInfo,
  stripeSignUp,
  webhook,
};
