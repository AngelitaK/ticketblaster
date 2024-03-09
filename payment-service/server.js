//env things
require('dotenv').config();
const apiKey = process.env.API_KEY;
const secretKey = process.env.SECRET_KEY;
console.log(secretKey);

const express = require('express');
const bodyParser = require('body-parser');
const stripe = require('stripe')(secretKey);
const cors = require('cors');

const app = express();
const port = 5050;

// Use cors middleware
const corsOptions = {
  origin: 'http://localhost',
  methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
  credentials: true,
};

app.use(cors(corsOptions));


app.use(bodyParser.json());

// Endpoint for processing payments for RESALE tickets C2C
app.post('/payment/v1/stripe/stripe_c2c/:payment_details', async (req, res) => {
  try {
    const { buyer_payment_info, seller_payment_info } = req.body;

    // Process payment for buyer
    const buyerPaymentIntent = await stripe.paymentIntents.create({
      amount: buyer_payment_info.amount,
      currency: buyer_payment_info.currency,
      payment_method: buyer_payment_info.payment_method,
      confirmation_method: 'manual',
      confirm: true,
    });

    // Process payment for seller
    const sellerPaymentIntent = await stripe.paymentIntents.create({
      amount: seller_payment_info.amount,
      currency: seller_payment_info.currency,
      payment_method: seller_payment_info.payment_method,
      confirmation_method: 'manual',
      confirm: true,
    });

    // Check payment results and take appropriate actions

    // Payment successful, transfer money to seller
    if (buyerPaymentIntent.status === 'succeeded' && sellerPaymentIntent.status === 'succeeded') {
      // Perform necessary actions and return confirmation
      res.json({ status: 'success', message: 'Payment successful' });
    } else {
      // Payment failed, handle accordingly

      // Refund process for failed payment
      const refund = await stripe.refunds.create({
        payment_intent: buyerPaymentIntent.id, // Refund to the buyer
      });

      console.log('Refund Process for Failed Payment (C2C):', refund);

      res.json({ status: 'error', message: 'Payment failed' });
    }
  } catch (error) {
    // Handle errors, initiate refund, and log
    console.error(error);

    // Refund process for errors
    if (buyerPaymentIntent && buyerPaymentIntent.status === 'succeeded') {
      // Refund to the buyer if paymentIntent for the buyer is successful
      const refund = await stripe.refunds.create({
        payment_intent: buyerPaymentIntent.id,
      });

      console.log('Refund Process for Error (C2C):', refund);
    }

    res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
});


// Endpoint for processing payments for NEW tickets B2C
app.post('/payment/v1/stripe/stripe_b2c/:payment_details', async (req, res) => {
  try {
    const { payment_info } = req.body;

    // Process payment
    const paymentIntent = await stripe.paymentIntents.create({
      amount: payment_info.amount,
      currency: payment_info.currency,
      payment_method: payment_info.payment_method,
      confirmation_method: 'manual',
      confirm: true,
    });

    // Check payment result and take appropriate actions
    if (paymentIntent.status === 'succeeded') {
      // Payment successful, perform necessary actions and return confirmation
      res.json({ status: 'success', message: 'Payment successful' });
    } else {
      // Payment failed, handle accordingly

      // Refund process for failed payment
      const refund = await stripe.refunds.create({
        payment_intent: paymentIntent.id,
      });

      console.log('Refund Process for Failed Payment (B2C):', refund);

      res.json({ status: 'error', message: 'Payment failed' });
    }
  } catch (error) {
    // Handle errors, initiate refund, and log
    console.error(error);

    // Refund process for errors
    const refund = await stripe.refunds.create({
      payment_intent: paymentIntent.id, // Make sure paymentIntent is defined
    });

    console.log('Refund Process for Error (B2C):', refund);

    res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
});

app.listen(port, () => {
  console.log(`Payment microservice listening at http://localhost:${port}`);
});
