require('dotenv').config();
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);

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
      refresh_url: "http://localhost:5050", 
      return_url: "http://localhost:5050", 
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
    res.status(500).json({ error});
  }
};

//To check for payment intent success ONLY
const webhook = async (req, res) => {
  const event = req.body;

  // Handle the event
  switch (event.type) {
    case "payment_intent.succeeded":
      const paymentIntent = event.data.object;
      // console.log(paymentIntent)
      console.log("Payment Successful!");

      const paymentNotification = {
        type: "payment_success",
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
  stripeSignUp,
  webhook,
};
