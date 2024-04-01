const express = require("express");
const {
  healthcheck,
  getStripeAccounts,
  processStripePaymentC2C,
  processStripePaymentB2C,
  stripeSignUp,
  webhook,
  sendPaymentStatusMessageBooking,
  sendPaymentStatusMessageResale,
} = require("../controllers/stripe.controller");
const router = express.Router();

router.get("/payment-healthcheck", healthcheck);
router.get("/getStripeAccounts", getStripeAccounts);
router.post("/stripe/processStripePaymentC2C", processStripePaymentC2C);
router.post("/stripe/processStripePaymentB2C", processStripePaymentB2C);
router.post("/stripe/sign-up", stripeSignUp);
router.post("/stripe/webhook", webhook);
router.post("/booking/orchestrator/notification", sendPaymentStatusMessageBooking);
router.post("/resale/orchestrator/notification", sendPaymentStatusMessageResale);

module.exports = router;
