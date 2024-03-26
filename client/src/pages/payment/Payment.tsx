import { loadStripe } from "@stripe/stripe-js";
import React from "react";
import { Helmet } from "react-helmet-async";
import { Box, Button, Text } from "@chakra-ui/react";
import { useAuth } from "~auth";
// import jsonData from '/tempData.json';
// console.log(jsonData);

//doesnt work, need to fix
const stripePublicKey = import.meta.env.STRIPE_PUBKEY;
console.log(stripePublicKey);
console.log(import.meta.env);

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
//     transfer_data: {
//       destination: "acct_1OwhYzE48fSaRjF6",
//     },
//   },
//   success_url: "http://localhost:5050",
//   cancel_url: "http://localhost:5050",
// });
const publicKey ="pk_test_51Orlj9CtR7b5DW8lk1k7WqaVXKVXVkkvBV7GATX9s56JSFeZiHMVCSUfzDZtdTkIEOpMYA6Nnn2hfY8KwbjsdRvv00IwPXR1So";
const secretKey ="sk_test_51Orlj9CtR7b5DW8lR1JllVkBRGk1pLoD1kYDQBFEBicGu709vUzlwCNaFapbmX1yicnCBCnymB9vSB2xjuGNDuX2000FiPhEwa";
// const stripe = require("stripe")(secretKey);

const Payment: React.FC = () => {
  //For new tickets
  const createCheckoutSessionC2B = async () => {
    console.log("test");
  };

  const createCheckoutSessionC2C = async () => {
    console.log("test2");

    try {
      //stripe loading
      const stripe = await loadStripe(secretKey);
      console.log(stripe);

      if (!stripe) {
        console.error("Stripe is not initialized.");
        return;
      }
      // console.log(stripe);

      const response = await fetch("/getData.json");
      if (!response.ok) {
        throw new Error("Error fetching information");
      }

      const responseData = await response.json();
      const checkoutTickets = responseData.data;
      console.log(checkoutTickets);

      //create stripe product
      const ticketsData = [];

      for (const ticket of checkoutTickets) {
        console.log(ticket);

        const type = ticket.ticket_type;
        const price = parseFloat(ticket.price);
        const eventName = ticket.event_name;

        // const product = await stripe.products.create({
        //   name: eventName,
        // });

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
