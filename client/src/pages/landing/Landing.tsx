import { Helmet } from "react-helmet-async";
import { Box } from "@chakra-ui/react";

const LandingPage = () => {
  return (
    <Box>
      <Helmet>
        <title>Landing</title>
        <meta name="description" content="Home" />
      </Helmet>
      Landing
    </Box>
  );
};

export default LandingPage;
