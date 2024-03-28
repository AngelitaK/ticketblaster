const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
// const connection = require("../server"); // Import MySQL connection

// Function to fetch data from the ticketblaster table
// const getTicketData = async (req, res) => {
//   try {
//     connection.query("SELECT * FROM ticketblaster", (err, results) => {
//       if (err) {
//         console.error("Error fetching ticket data: " + err.stack);
//         res.status(500).json({ error: "Error fetching ticket data" });
//         return;
//       }
//       console.log(results);
//       // Send the fetched data as response
//       res.status(200).json({ data: results });
//     });
//   } catch (error) {
//     console.error("Error fetching ticket data: " + error.stack);
//     res.status(500).json({ error: "Error fetching ticket data" });
//   }
// };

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
  // getTicketData,
  stripeSignUp,
  webhook,
};
