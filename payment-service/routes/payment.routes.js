const express = require('express')
const { processStripePaymentC2C, processStripePaymentB2C, stripeSignUp, webhook } = require('../controllers/stripe.controller')
const router = express.Router()

router.post('/payment/v1/stripe/stripe_c2c/:payment_details', processStripePaymentC2C);
router.post('/payment/v1/stripe/stripe_b2c/:payment_details', processStripePaymentB2C);
router.post('/stripe-signup', stripeSignUp)
router.post('/webhook', webhook)

module.exports = router