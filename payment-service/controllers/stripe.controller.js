const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
// const amqp = require('amqplib')
const { sendMessageToQueue, connectToMQ } = require("../rabbitmq");

//Sequelize models
const PaymentInfo = require("../models/PaymentInfo");
const Account = require("../models/Account");
const Booking = require("../models/Booking");

// Function to create a Stripe Connect Express account
const createStripeAccount = async () => {
  try {
    const account = await stripe.accounts.create({
      type: "express",
    });

    // Create an account link for onboarding
    const accountLink = await stripe.accountLinks.create({
      account: account.id,
      refresh_url: "http://localhost:5050", 
      return_url: "http://localhost:5050", 
      type: "account_onboarding",
    });

    console.log("Account Link URL:", accountLink.url);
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
    const { url, id } = await createStripeAccount();
    res.status(200).json({ url: url, id: id });
  } catch (error) {
    console.error("Error during signup: ", error);
  }
};

const session = await stripe.checkout.sessions.create({
  mode: "payment",
  line_items: [
    {
      price: "280", //test data only
      quantity: 1,
    },
  ],
  payment_intent_data: {
    application_fee_amount: 123,
    transfer_data: {
      destination: "{{CONNECTED_ACCOUNT_ID}}",
    },
  },
  success_url: "http://localhost:5050",
  cancel_url: "http://localhost:5050",
});

// Endpoint for processing payments for RESALE tickets C2C
const processStripePaymentC2C = async (req, res) => {
  try {
    const { buyer_payment_info, seller_payment_info } = req.body;

    // Process payment for buyer
    const buyerPaymentIntent = await stripe.paymentIntents.create({
      amount: buyer_payment_info.amount,
      payment_method: buyer_payment_info.payment_method,
      confirmation_method: "manual",
      confirm: true,
    });

    // Process payment for seller
    const sellerPaymentIntent = await stripe.paymentIntents.create({
      amount: seller_payment_info.amount,
      payment_method: seller_payment_info.payment_method,
      confirmation_method: "manual",
      confirm: true,
    });

    // Check payment results and take appropriate actions
    // Payment successful, transfer money to seller
    if (
      buyerPaymentIntent.status === "succeeded" &&
      sellerPaymentIntent.status === "succeeded"
    ) {
      await PaymentInfo.create({
        // Provide necessary data for the PaymentInfo model
      });

      // Perform necessary actions and return confirmation
      res.json({ status: "success", message: "Payment successful" });
    } else {
      // Payment failed, handle accordingly
      // Refund process for failed payment
      const refund = await stripe.refunds.create({
        payment_intent: buyerPaymentIntent.id, // Refund to the buyer
      });

      console.log("Refund Process for Failed Payment (C2C):", refund);

      res.json({ status: "error", message: "Payment failed" });
    }
  } catch (error) {
    // Handle errors, initiate refund, and log
    console.error(error);

    // Refund process for errors
    if (buyerPaymentIntent && buyerPaymentIntent.status === "succeeded") {
      // Refund to the buyer if paymentIntent for the buyer is successful
      const refund = await stripe.refunds.create({
        payment_intent: buyerPaymentIntent.id,
      });

      console.log("Refund Process for Error (C2C):", refund);
    }

    res.status(500).json({ status: "error", message: "Internal server error" });
  }
};

// Endpoint for processing payments for NEW tickets B2C
const processStripePaymentB2C = async (req, res) => {
  try {
    const { payment_info } = req.body;

    // Process payment
    const paymentIntent = await stripe.paymentIntents.create({
      amount: payment_info.amount,
      payment_method: payment_info.payment_method,
      confirmation_method: "manual",
      confirm: true,
    });

    // Check payment result and take appropriate actions
    if (paymentIntent.status === "succeeded") {
      // Payment successful, perform necessary actions and return confirmation

      await PaymentInfo.create({
        account_id: buyer_payment_info.account_id,
        booking_id: buyer_payment_info.booking_id,
        amount: buyer_payment_info.amount,
        status: "Successful"
      });

      res.json({ status: "success", message: "Payment successful" });
    } 
    
    // Refund process for failed payment
    else {
      await PaymentInfo.create({
        account_id: buyer_payment_info.account_id,
        booking_id: buyer_payment_info.booking_id,
        amount: buyer_payment_info.amount,
        status: "Unsuccessful"
      });

      const refund = await stripe.refunds.create({
        payment_intent: paymentIntent.id,
      });

      console.log("Refund Process for Failed Payment (B2C):", refund);

      res.json({ status: "error", message: "Payment failed" });
    }
  } 
  catch (error) {
    // Handle errors, initiate refund, and log
    console.error(error);

    // Refund process for errors
    const refund = await stripe.refunds.create({
      payment_intent: paymentIntent.id, // Make sure paymentIntent is defined
    });

    console.log("Refund Process for Error (B2C):", refund);

    res.status(500).json({ status: "error", message: "Internal server error" });
  }
};

const webhook = async (req, res) => {
  const event = req.body;

  // Handle the event
  switch (event.type) {
    case "payment_intent.succeeded":
      const paymentIntent = event.data.object;
      // console.log(paymentIntent)
      console.log("Payment Successful!");

      // Send push notification to RabbitMQ
      const channel = await connectToMQ();
      const paymentNotification = {
        type: "payment_success",
        paymentIntent,
      };
      await sendMessageToQueue(channel, paymentNotification);

      // Then define and call a method to handle the successful payment intent.
      // handlePaymentIntentSucceeded(paymentIntent);
      break;
    case "payment_method.attached":
      const paymentMethod = event.data.object;
      // Then define and call a method to handle the successful attachment of a PaymentMethod.
      // handlePaymentMethodAttached(paymentMethod);
      break;
    // ... handle other event types
    default:
      console.log("Unhandled event type: " + event.type);
  }
  // Return a response to acknowledge receipt of the event
  res.json({ received: true });
};

module.exports = {
  processStripePaymentC2C,
  processStripePaymentB2C,
  stripeSignUp,
  webhook,
};
