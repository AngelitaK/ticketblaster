require('dotenv').config();

const pubKey = process.env.STRIPE_PUBKEY;
const secretKey = process.env.STRIPE_SECRET_KEY;
console.log("secret " + secretKey);

// Access MySQL information from env
const username = process.env.MYSQL_USER;
const password = process.env.MYSQL_PASS;
const server = process.env.MYSQL_SERVER;
const db = process.env.MYSQL_DB;

console.log(`Username: ${username}`);
console.log(`Password: ${password}`);
console.log(`Server: ${server}`);
console.log(`Database: ${db}`);

const mysqlConfig = {
  user: username,
  password: password,
  host: server,
  database: db,
};

//integrate with MySQL
const bodyParser = require('body-parser');
const Ticket = require('./models/Ticket');
const Event = require('./models/Event');

const express = require('express');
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

// Endpoint to get all tickets
app.get('/tickets', async (req, res) => {
  try {
    const tickets = await Ticket.findAll();
    res.json(tickets);
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
});

// Endpoint to get all events
app.get('/events', async (req, res) => {
  try {
    const events = await Event.findAll({ include: Ticket });
    res.json(events);
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
});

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
