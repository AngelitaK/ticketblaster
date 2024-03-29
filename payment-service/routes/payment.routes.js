const express = require('express')
const {processStripePaymentC2C, processStripePaymentB2C, getPaymentInfo, stripeSignUp, webhook } = require('../controllers/stripe.controller')
const router = express.Router()

router.get('/getPaymentInfo', getPaymentInfo);
router.post('/stripe/processStripePaymentC2C', processStripePaymentC2C);
router.post('/stripe/processStripePaymentB2C', processStripePaymentB2C);
router.post('/stripe/sign-up', stripeSignUp);
router.post('/stripe/webhook', webhook);

module.exports = router 