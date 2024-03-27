import { loadStripe } from "@stripe/stripe-js";
import Stripe from "stripe";
import React from "react";
import { Helmet } from "react-helmet-async";
import { Box, Button, Text } from "@chakra-ui/react";
import { useAuth } from "~auth";
import { useNavigate } from 'react-router-dom';

//doesnt work, need to fix
const stripePublicKey = import.meta.env.STRIPE_PUBKEY;
console.log(stripePublicKey);
console.log(import.meta.env);

//delete once the env works
const publicKey =
  "pk_test_51Orlj9CtR7b5DW8lk1k7WqaVXKVXVkkvBV7GATX9s56JSFeZiHMVCSUfzDZtdTkIEOpMYA6Nnn2hfY8KwbjsdRvv00IwPXR1So";
const secretKey =
  "sk_test_51Orlj9CtR7b5DW8lR1JllVkBRGk1pLoD1kYDQBFEBicGu709vUzlwCNaFapbmX1yicnCBCnymB9vSB2xjuGNDuX2000FiPhEwa";

//place here first
// const session = await stripe.checkout.sessions.create({
//   mode: "payment",
//   line_items: [
//     {
//       price: "280", //test data only
//       quantity: 1,
//     },
//   ],
//   payment_intent_data: {
//     application_fee_amount: 123,
////transfer data is only for user to user
//     transfer_data: {
//       destination: "acct_1OwhYzE48fSaRjF6",
//     },
//   },
//   success_url: "http://localhost:5050",
//   cancel_url: "http://localhost:5050",
// });

//load stripe
// const stripePromise = loadStripe(publicKey);
const stripe = new Stripe(secretKey, { apiVersion: "2023-10-16" });

//tax rate
const taxRate = await stripe.taxRates.create({
  display_name: 'Tax',
  inclusive: false,
  percentage: 1,
  country: 'SG',
  description: 'Tax',
});

console.log(taxRate);

const Payment: React.FC = () => {
  //check if stripe is initialised
  if (!stripe) {
    console.error("Stripe is not initialised.");
    return;
  }
  // console.log(stripe);

  //For new tickets
  const createCheckoutSessionC2B = async () => {
    console.log("test c2b");

    try {
      //stripe promise loading
      // const stripeP = await stripePromise;

      const response = await fetch("/getData.json");
      if (!response.ok) {
        alert("Error fetching information. Please try again")
        throw new Error("Error fetching information");
      }

      const responseData = await response.json();
      const checkoutTickets = responseData.data;
      // console.log(checkoutTickets);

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
        tax_rates: [taxRate.id]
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
      alert("Error! Please try again")
      console.error(error);
    }
  };

  const createCheckoutSessionC2C = async () => {
    console.log("test2");

    try {
      //stripe promise loading
      const response = await fetch("/getData.json");
      if (!response.ok) {
        throw new Error("Error fetching information");
      }

      const responseData = await response.json();
      const checkoutTickets = responseData.data;
      console.log(checkoutTickets);

      //create stripe product
      const products = [];

      for (const ticket of checkoutTickets) {
        console.log(ticket);

        const type = ticket.ticket_type;
        const price = parseFloat(ticket.price);
        const eventName = ticket.event_name;

        //test
        const product = await stripe.products.create({
          name: eventName + " " + type,
        });

        const priceInCents = Math.round(price * 100);

        const priceStripe = await stripe.prices.create({
          product: product.id,
          unit_amount: priceInCents,
          currency: "sgd",
        });

        products.push({ product, priceStripe });
      }
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <Box h="100vh" w="100%">
      <Helmet>
        <title>Payment</title>
        <meta name="description" content="Payment" />
      </Helmet>

      {/* customer to business */}
      <Button onClick={createCheckoutSessionC2B} colorScheme="blue">
        Checkout New Tickets
      </Button>

      {/* customer to customer */}
      <Button onClick={createCheckoutSessionC2C} colorScheme="blue">
        Checkout Customer to Customer
      </Button>

      <Text>pls work</Text>
    </Box>
  );
};

export default Payment;
