import React from 'react';
import { Button, useToast } from '@chakra-ui/react';
import { loadStripe } from '@stripe/stripe-js';
import dotenv from 'dotenv';
import path from 'path';
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

//To connect to stripe hosted checkout page
const stripePromise = loadStripe(process.env.STRIPE_PUBKEY || '');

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
//       destination: "{{CONNECTED_ACCOUNT_ID}}",
//     },
//   },
//   success_url: "http://localhost:5050",
//   cancel_url: "http://localhost:5050",
// });

const Payment: React.FC = () => {
  const toast = useToast();

  const handlePayment = async () => {
    const stripe = await stripePromise;

    // Handle case where Stripe is null
    if (!stripe) {
      toast({
        title: 'Error',
        description: 'Failed to load Stripe',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    const { error } = await stripe.redirectToCheckout({
      mode: 'payment',
      lineItems: [{ price: '280', quantity: 1 }],
      successUrl: 'http://localhost:5050',
      cancelUrl: 'http://localhost:5050',
    });

    if (error) {
      toast({
        title: 'Error! Your transaction are unable to go through',
        description: error.message,
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    }
  };

  return (
    <div>
      <h1>Checkout Page</h1>
      <Button onClick={handlePayment} colorScheme="blue">
      Pay
    </Button>
    </div>
  );
};

export default Payment;
