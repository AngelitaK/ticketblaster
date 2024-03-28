const express = require('express')
const { getTicketData, stripeSignUp, webhook } = require('../controllers/stripe.controller')
const router = express.Router()

// router.post('/payment/v1/stripe/stripe_c2c/:payment_details', processStripePaymentC2C);
// router.post('/stripe/payment/v1/stripe/stripe_b2c/:payment_details', createCheckoutSessionB2C);
router.get('/getTickets', getTicketData);
router.post('/stripe/sign-up', stripeSignUp);
router.post('/stripe/webhook', webhook);

module.exports = router 