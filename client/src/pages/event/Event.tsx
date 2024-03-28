import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import {
  Box,
  Flex,
  Heading,
  SimpleGrid,
  Container,
  Stack,
  Input,
  InputGroup,
  InputLeftElement,
  Button,
} from "@chakra-ui/react";
import { AddIcon, SearchIcon } from "@chakra-ui/icons";

import { EventData } from "~types/data";
import { generateEventData } from "~shared/util/MockEventData";
import Card from "~components/card/Card";
import { Link as ReactRouterLink } from 'react-router-dom'
import { Link as ChakraLink } from '@chakra-ui/react'

const Event = () => {
  const [events, setEvents] = useState<EventData[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>("");

  useEffect(() => {
    const eventData = generateEventData(100);
    setEvents(eventData);
  }, []);

  const filteredEvents = events.filter((event) =>
    event.event_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSearch = () => {
    // Perform search based on searchTerm
    // Optionally, you can update state or perform any other action here
    console.log("Search term:", searchTerm);
  };

  const handleKeyPress = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      handleSearch();
    }
  };

  return (
    <Box bg="white">
      <Helmet>
        <title>Events</title>
        <meta name="description" content="Events" />
      </Helmet>
      <Container
        as={Flex}
        maxW={"6xl"}
        alignItems={"center"}
        justifyContent={"space-between"}
      >
        <Stack
          w={"full"}
          justify={"end"}
          textAlign={"center"}
          mt={"5"}
          px={{ base: 4, md: 8 }}
        >
          <Heading>Events</Heading>
          <Flex>
            <InputGroup>
              <InputLeftElement pointerEvents='none'>
                <SearchIcon color='gray.300' />
              </InputLeftElement>
              <Input
                placeholder="Search events"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyPress={handleKeyPress}
              />
            </InputGroup>
            <ChakraLink as={ReactRouterLink} to="/createEvent">
              <Button
                colorScheme="green"
                leftIcon={<AddIcon />}
                ml={2}
                onClick={handleSearch}
              >
                Create Event
              </Button>
            </ChakraLink>
          </Flex>
          <Flex>
            <SimpleGrid
              columns={{ base: 2, md: 2, lg: 3 }}
              spacing={5}
              paddingTop="5"
              paddingBottom="5"
            >
              {filteredEvents.map((event) => (
                <Box key={event.event_id} height="100%">
                  <Card
                    id={event.event_id}
                    title={event.event_name}
                    description={event.event_details}
                    location={event.event_location}
                    datetime={event.event_datetime}
                  />
                </Box>
              ))}
            </SimpleGrid>
          </Flex>
        </Stack>
      </Container>
    </Box>
  );
};

export default Event;
