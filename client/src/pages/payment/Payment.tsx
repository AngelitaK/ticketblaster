import Stripe from "stripe";
import React from "react";
import { Helmet } from "react-helmet-async";
import { Box, Button, Text, useToast, UseToastOptions } from "@chakra-ui/react";
import { useAuth } from "~auth";
import axios from "axios";

//doesnt work, need to fix
const stripePublicKey = import.meta.env.STRIPE_PUBKEY;
console.log(stripePublicKey);
console.log(import.meta.env);

//delete once the env works
const secretKey =
  "sk_test_51Orlj9CtR7b5DW8lR1JllVkBRGk1pLoD1kYDQBFEBicGu709vUzlwCNaFapbmX1yicnCBCnymB9vSB2xjuGNDuX2000FiPhEwa";

//load stripe
const stripe = new Stripe(secretKey, { apiVersion: "2023-10-16" });

const Payment: React.FC = () => {
  const toast = useToast();
  //check if stripe is initialised
  if (!stripe) {
    console.error("Stripe is not initialised.");
    return;
  }

  const stripeOnboarding = async () => {
    try {
      const data = { user_id: 3 };
      console.log(data);
      
      const response = await fetch("http://localhost:5050/api/stripe/sign-up", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({data}),
      });
      
      if (!response.ok) {
        throw new Error("Error creating a session Stripe onboarding");
      }
      
      const responseData = await response.json();
      console.log(responseData);
      window.location.href = responseData.url;
    } catch (error) {
      toast({
        title: "You already have a Stripe account",
        status: "error",
        isClosable: true,
      })
      // alert("Error! Please try again");
      console.error(error);
    }
  };

  const createCheckoutSessionB2C = async () => {
    try {
      const response = await fetch("/getData.json");//this replace with the data sent by orchestrator
      if (!response.ok) {
        throw new Error("Error fetching payment data");
      }
      
      const paymentData = await response.json();
      
      const responseBackend = await fetch("http://localhost:5050/api/stripe/processStripePaymentB2C", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ data: paymentData }),
      });
      
      if (!responseBackend.ok) {
        throw new Error("Error creating checkout session");
      }
      
      const responseData = await responseBackend.json();
      console.log(responseData);

      window.location.href = responseData.sessionUrl;
    } catch (error) {
      alert("Error! Please try again");
      console.error(error);
    }
  };

  //for resale ticket
  const createCheckoutSessionC2C = async () => {
    try {
      const response = await fetch("/resaleData.json");//this replace with the data sent by orchestrator
      if (!response.ok) {
        throw new Error("Error fetching payment data");
      }
      
      const paymentData = await response.json();
      
      const responseBackend = await fetch("http://localhost:5050/api/stripe/processStripePaymentC2C", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ data: paymentData }),
      });
      
      if (!responseBackend.ok) {
        throw new Error("Error creating checkout session");
      }
      
      const responseData = await responseBackend.json();
      console.log(responseData);

      window.location.href = responseData.sessionUrl;
    } catch (error) {
      alert("Error! Please try again");
      console.error(error);
    }
  }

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

      {/* simulate stripe on boarding */}
      <Button onClick={stripeOnboarding} colorScheme="blue" mb={4}>
        Stripe Onboarding
      </Button>

      {/* customer to business */}
      <Button onClick={createCheckoutSessionB2C} colorScheme="blue" mb={4}>
        Checkout New Tickets
      </Button>

      {/* customer to customer */}
      <Button onClick={createCheckoutSessionC2C} colorScheme="blue" mb={4}>
        Checkout Resale Tickets
      </Button>
    </Box>
  );
};

export default Payment;
