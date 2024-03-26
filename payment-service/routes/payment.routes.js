const express = require('express')
const { getTicketData, stripeSignUp, webhook } = require('../controllers/stripe.controller')
const router = express.Router()

// router.post('/payment/v1/stripe/stripe_c2c/:payment_details', processStripePaymentC2C);
// router.post('/payment/v1/stripe/stripe_b2c/:payment_details', processStripePaymentB2C);
router.get('/getTickets', getTicketData);
router.post('/api/stripe/sign-up', stripeSignUp);
router.post('/webhook', webhook);

module.exports = router