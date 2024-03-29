const express = require('express')
const {processStripePaymentB2C, getPaymentInfo, stripeSignUp, webhook } = require('../controllers/stripe.controller')
const router = express.Router()

// router.post('/payment/v1/stripe/stripe_c2c/:payment_details', processStripePaymentC2C);
router.post('/stripe/payment/v1/stripe/stripe_b2c/:payment_details', processStripePaymentB2C);
router.get('/getPaymentInfo', getPaymentInfo);
router.post('/stripe/sign-up', stripeSignUp);
router.post('/stripe/webhook', webhook);

module.exports = router 