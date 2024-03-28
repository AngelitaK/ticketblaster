import { Helmet } from "react-helmet-async";
import {Box, Container, Flex, SimpleGrid} from "@chakra-ui/react";
import {useEffect, useState} from "react";
import axios from "axios";

import  { CartData } from "~types/data/CartData.ts";
import Card from "~components/card/Card.tsx";

const HomePage = () => {
  const [cartData, setCartData] = useState<CartData[]>([]);

  useEffect(() => {
    const cartData: CartData[]  = [];

    axios.get("https://stripe-service-delta.vercel.app/api/cart/get-all-cartitems", {
      headers: {
        "Access-Control-Allow-Headers": "Origin, X-Requested-With, Content-Type, Accept",
        'Content-Type': 'application/json;charset=UTF-8',
        "Access-Control-Allow-Origin": "*",
      }
    }).then((response: any) => {
      if (response.status < 200 || response.status >= 300) {
        throw Error("Server returned status code other than 2XX");
      }

      let responseData: any = response.data.data;

      console.log("Number of items retrieved: " + responseData.length);
      for (let index: number = 0; index < responseData.length; index++) {
        let product: any = responseData[index];

        cartData.push({
          product_id: product.hasOwnProperty("productid") ? BigInt(product["productid"]) : BigInt(index),
          account_id: product.hasOwnProperty("accid") ? BigInt(product["accid"]) : BigInt(0),
          product_name: product.hasOwnProperty("productname") ? product["productname"] : null,
          description: product.hasOwnProperty("description") ? product["description"] : null,
          price: product.hasOwnProperty("price") ? product["price"] : null,
          size: product.hasOwnProperty("size") ? product["size"] : null,
          quantity: product.hasOwnProperty("quantity") ? BigInt(product["quantity"]) : BigInt(0),
          images: product.hasOwnProperty("images") ? product["images"] : null,
          created_on: product.hasOwnProperty("created_on") ? product["created_on"] : null,
          category: product.hasOwnProperty("category") ? product["category"] : null,
          for_women: product.hasOwnProperty("forwomen") ? product["forwomen"] : null,
          for_men: product.hasOwnProperty("formen") ? product["formen"] : null
        })
      }

      console.log("Extracted Data");
      setCartData(cartData);
      console.log("Set Data")
    }).catch(error => {
      console.log(error);
    })
  }, []);

  return (
    <Box
      h="100vh"
      w="100%"
    >
      <Helmet>
        <title>Home</title>
        <meta name="description" content="Home" />
      </Helmet>
      <Container
        maxW={"6xl"}
        alignItems={"center"}
        justifyContent={"space-between"}
      >
        <Flex >
          <Flex mt="5">
            <SimpleGrid
                columns={{ base: 2, md: 2, lg: 3 }}
                spacing={5}
                paddingTop="5"
                paddingBottom="5"
            >
              {cartData.map((cartData) => (
                  <Box key={cartData.product_id} height="100%">
                    <Card
                        id={cartData.product_id?.toString() ?? 'placeholder'}
                        title={cartData.product_name?.toString() ?? 'placeholder'}
                        description={cartData.description?.toString() ?? 'placeholder'}
                        location={cartData.price?.toString() ?? 'placeholder'}
                        datetime={cartData.created_on?.toString() ?? 'placeholder'}
                    />
                  </Box>
              ))}
            </SimpleGrid>
          </Flex>
        </Flex>
      </Container>
    </Box>
  );
};

export default HomePage;
