import { Helmet } from "react-helmet-async";
import { Box } from "@chakra-ui/react";

const HomePage = () => {
  return (
    <Box
      h="100vh"
      w="100%"
    >
      <Helmet>
        <title>Home</title>
        <meta name="description" content="Home" />
      </Helmet>
      Home
    </Box>
  );
};

export default HomePage;
