import { loadStripe } from '@stripe/stripe-js';
require('dotenv').config();

const apiKey = process.env.API_KEY;
const secretKey = process.env.SECRET_KEY;


const express = require('express');
const bodyParser = require('body-parser');
const stripe = require('stripe')(secretKey);
console.log(secretKey);

const app = express();
const port = 5000;

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.post('/create-payment-intent', async (req, res) => {
  try {
    const { amount, currency } = req.body;

    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency,
    });

    res.json({ clientSecret: paymentIntent.client_secret });
  } catch (error) {
    console.error(error);
    res.status(500).send('Internal Server Error');
  }
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
