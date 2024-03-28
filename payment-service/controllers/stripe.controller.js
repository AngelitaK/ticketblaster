const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
const connection = require("../server"); // Import MySQL connection
const mysql = require('mysql2');

const pool = mysql.createPool({
  host: process.env.MYSQL_HOST,
  user: process.env.MYSQL_USER,
  password: process.env.MYSQL_PASSWORD,
  database: process.env.MYSQL_DATABASE,
  waitForConnections: true,
  queueLimit: 0
});

// Function to fetch data from the ticketblaster table
const getPaymentInfo = async (req, res) => {
  const getConnection = () => {
    return pool.promise();
  };

  try {
    // Get a connection from the pool
    const connection = await getConnection();
    // Execute the query
    const [rows, fields] = await connection.query("SELECT * FROM PaymentInfo");
    console.log("SUCCESS: ", rows);
    // Release the connection back to the pool
    // Send the fetched data as response
    res.status(200).json({ data: rows });
  } catch (error) {
    console.error("Error fetching payment data: " + error.stack);
    res.status(500).json({ error: "Error fetching payment data" });
  }
};

// Function to create a Stripe Connect Express account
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

//To check for payment intent success ONLY
const webhook = async (req, res) => {
  console.log("webhook called");

  const event = req.body;
  console.log(event);

  let paymentIntent;
  let paymentNotification;

  // Handle the event
  switch (event.type) {
    case "payment_intent.succeeded":
      paymentIntent = event.data.object;
      console.log("Payment Successful!");

      paymentNotification = {
        type: "payment_success",
        paymentIntent,
      };
      break;

    case "payment_intent.payment_failed":
      paymentIntent = event.data.object;
      console.log("Payment Failed!");

      paymentNotification = {
        type: "payment_failed",
        paymentIntent,
      };
      break;

    case "payment_intent.processing":
      paymentIntent = event.data.object;
      console.log("Payment still processing!");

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
  // Return a response to acknowledge receipt of the event
  res.json({ received: true });
};

module.exports = {
  // processStripePaymentC2C,
  // processStripePaymentB2C,
  getPaymentInfo,
  stripeSignUp,
  webhook,
};
