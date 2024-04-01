const express = require("express");
const {
  getPaymentInfo,
  getStripeAccounts,
  processStripePaymentC2C,
  processStripePaymentB2C,
  stripeSignUp,
  webhook,
  sendPaymentStatusMessageBooking,
  sendPaymentStatusMessageResale,
} = require("../controllers/stripe.controller");
const router = express.Router();

router.get("/getPaymentInfo", getPaymentInfo);
router.get("/getStripeAccounts", getStripeAccounts);
router.post("/stripe/processStripePaymentC2C", processStripePaymentC2C);
router.post("/stripe/processStripePaymentB2C", processStripePaymentB2C);
router.post("/stripe/sign-up", stripeSignUp);
router.post("/stripe/webhook", webhook);
router.post("/booking/orchestrator/notification", sendPaymentStatusMessageBooking);
router.post("/resale/orchestrator/notification", sendPaymentStatusMessageResale);

module.exports = router;
