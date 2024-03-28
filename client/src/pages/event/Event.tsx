import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import {
    Box,
    Flex,
    Heading,
    SimpleGrid,
    Container,
    Stack,
  } from "@chakra-ui/react";
// import { Searchbar, Pagination, PaginationProps } from "@opengovsg/design-system-react";
import { Searchbar } from "@opengovsg/design-system-react";

import { EventData } from "~types/data";
import { generateEventData } from "~shared/util/MockEventData";
import Card from "~components/card/Card";

const Event = () => {
  const [events, setEvents] = useState<EventData[]>([]);
  // const [eventName, setEventName] = useState<string>("");
    const [_, setEventName] = useState<string>("");

    useEffect(() => {
        // This is where the API call would go
    const eventData = generateEventData(100);
    setEvents(eventData);
  }, []);

  return (
    <Box bg="white" >
      <Helmet>
        <title>Events</title>
        <meta name="description" content="Events" />
      </Helmet>
      <Container
        as={Flex}
        maxW={'6xl'}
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
          <Heading>
            Events
          </Heading>
          <Flex>
            <Box>
              <Searchbar
                isExpanded={true}
                collapseOnClear={false}
                placeholder="Search events"
                onSearch={(value: string) => {
                  setEventName(value);
                }}
              />
            </Box>
          </Flex>
          <Flex >
            <Flex mt="5">
              <SimpleGrid
                columns={{ base: 2, md: 2, lg: 3 }}
                spacing={5}
                paddingTop="5"
                paddingBottom="5"
              >
                {events.map((event) => (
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
          </Flex>
        </Stack>
      </Container>
    </Box>
    );
};

export default Event;
