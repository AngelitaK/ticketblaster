import { loadStripe } from "@stripe/stripe-js";
import Stripe from "stripe";
import React from "react";
import { Helmet } from "react-helmet-async";
import { Box, Button, Text } from "@chakra-ui/react";
import { useAuth } from "~auth";
import { useNavigate } from "react-router-dom";

//doesnt work, need to fix
const stripePublicKey = import.meta.env.STRIPE_PUBKEY;
console.log(stripePublicKey);
console.log(import.meta.env);

//delete once the env works
const publicKey =
  "pk_test_51Orlj9CtR7b5DW8lk1k7WqaVXKVXVkkvBV7GATX9s56JSFeZiHMVCSUfzDZtdTkIEOpMYA6Nnn2hfY8KwbjsdRvv00IwPXR1So";
const secretKey =
  "sk_test_51Orlj9CtR7b5DW8lR1JllVkBRGk1pLoD1kYDQBFEBicGu709vUzlwCNaFapbmX1yicnCBCnymB9vSB2xjuGNDuX2000FiPhEwa";

  //load stripe
// const stripePromise = loadStripe(publicKey);
const stripe = new Stripe(secretKey, { apiVersion: "2023-10-16" });

//tax rate
const taxRate = await stripe.taxRates.create({
  display_name: "Tax",
  inclusive: false,
  percentage: 1.5,
  country: "SG",
  description: "Tax",
});

const Payment: React.FC = () => {

  //check if stripe is initialised
  if (!stripe) {
    console.error("Stripe is not initialised.");
    return;
  }
  // console.log(stripe);

  //For new tickets
  const createCheckoutSessionB2C = async () => {
    try {
      const response = await fetch("/getData.json");
      if (!response.ok) {
        alert("Error fetching information. Please try again");
        throw new Error("Error fetching information");
      }

      const responseData = await response.json();
      const checkoutTickets = responseData.data;

      //create stripe product to push into stripe
      const products = [];

      for (const ticket of checkoutTickets) {
        console.log(ticket);

        const type = ticket.ticket_type;
        const price = parseFloat(ticket.price);
        const eventName = ticket.event_name;
        const name = eventName + " " + type + " Ticket";

        const product = await stripe.products.create({
          name: name,
        });

        console.log(product);

        const priceInCents = Math.round(price * 100);

        const priceStripe = await stripe.prices.create({
          product: product.id,
          unit_amount: priceInCents,
          currency: "sgd",
        });
        products.push({ product, priceStripe }); //push the product(ticket) to stripe
      }

      const lineItems = products.map((item) => ({
        price: item.priceStripe.id,
        quantity: 1,
        tax_rates: [taxRate.id],
      }));

      //create session to connect to stripe
      const session = await stripe.checkout.sessions.create({
        mode: "payment",
        line_items: lineItems,
        success_url: "http://localhost:5173/payment",
        cancel_url: "http://localhost:5173/payment",
      });

      console.log(session.url);

      if (!session.url) {
        return alert("not working");
      }

      window.location.href = session.url;
    } catch (error) {
      alert("Error! Please try again");
      console.error(error);
    }
  };

  //for resale ticket
  const createCheckoutSessionC2C = async () => {
    try {
      const response = await fetch("/resaleData.json");
      if (!response.ok) {
        alert("Error fetching information. Please try again");
        throw new Error("Error fetching information");
      }

      const responseData = await response.json();
      const checkoutTickets = responseData.data;

      //create stripe product to push into stripe
      const products = [];
      for (const ticket of checkoutTickets) {
        // console.log(ticket);

        const type = ticket.ticket_type;
        const price = parseFloat(ticket.price);
        const eventName = ticket.event_name;
        const name = eventName + " " + type + " Ticket";

        const product = await stripe.products.create({
          name: name,
        });
        console.log(product);

        const priceInCents = Math.round(price * 100);

        const priceStripe = await stripe.prices.create({
          product: product.id,
          unit_amount: priceInCents,
          currency: "sgd",
        });
        products.push({ product, priceStripe }); //push the product(ticket) to stripe
      }

      const lineItems = products.map((item) => ({
        price: item.priceStripe.id,
        quantity: 1,
        tax_rates: [taxRate.id],
      }));
      console.log(lineItems);

      const sellerID = checkoutTickets.map((ticket: any) => ticket.seller_stripe_id);
      console.log(sellerID[0]);
      
      //create session to connect to stripe
      const session = await stripe.checkout.sessions.create({
        mode: "payment",
        line_items: lineItems,
        payment_intent_data: {
          application_fee_amount: 300,
          //transfer data is only for user to user
          transfer_data: {
            destination: sellerID[0],
          },
        },
        success_url: "http://localhost:5173/payment",
        cancel_url: "http://localhost:5173/payment",
      });

      console.log(session.url);

      if (!session.url) {
        return alert("not working");
      }

      window.location.href = session.url;
    } catch (error) {
      alert("Error! Please try again");
      console.error(error);
    }
  };

  return (
    <Box
      h="100vh"
      w="100%"
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
    >
      <Helmet>
        <title>Payment</title>
        <meta name="description" content="Payment" />
      </Helmet>

      {/* customer to business */}
      <Button onClick={createCheckoutSessionB2C} colorScheme="blue" mb={4}>
        Checkout New Tickets
      </Button>

      {/* customer to customer */}
      <Button onClick={createCheckoutSessionC2C} colorScheme="blue" mb={4}>
        Checkout Customer to Customer
      </Button>
    </Box>
  );
};

export default Payment;
