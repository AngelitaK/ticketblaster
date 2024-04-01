import React, { useState }from 'react';
import { useParams } from 'react-router-dom';
import {
  Box,
  Flex,
  Heading,
  Text,
  Button,
  Stack,
  Divider,
  NumberInput,
  NumberInputField,
} from '@chakra-ui/react';

import { TicketData, EventData } from '~types/data';

const EventDetails = () => {
  // const { eventId } = useParams<{ eventId: string }>();

  // Sample Event Data
  const eventData: EventData[] = [
    {
      event_id: '1',
      event_name: 'Sample Event 1',
      event_datetime: '2022-06-12 02:14:55',
      event_details: 'Sample details 1',
      event_location: 'Sample location 1',
    }
  ];

  // Sample Ticket Data
  const ticketData: TicketData[] = [
    {
      ticket_id: 1,
      ticket_type: 'Regular',
      price: 200.0,
      availability: 100,
      event_id: '1',
    },
    {
      ticket_id: 2,
      ticket_type: 'VIP',
      price: 500.0,
      availability: 50,
      event_id: '1',
    },
  ];

  // const event: EventData | undefined = eventData.find(
  //   (event) => event.event_id === eventId
  // );

  
  // const tickets: TicketData[] = ticketData.filter(
  //   (ticket) => ticket.event_id === eventId
  // );

  const [selectedTickets, setSelectedTickets] = useState<{ [key: string]: number }>({});

  const event: EventData | undefined = eventData.find(
    (event) => event.event_id === '1'
  );

  const tickets: TicketData[] = ticketData.filter(
    (ticket) => ticket.event_id === '1'
  );

  const handleTicketSelection = (ticket: TicketData, quantity: number) => {
    setSelectedTickets({
      ...selectedTickets,
      [ticket.ticket_id]: quantity,
    });
  };

  const handleConfirmBooking = () => {
    console.log('Selected Tickets:', selectedTickets);
  };

  if (!event) {
    return (
      <Box>
        <Heading>Event Not Found</Heading>
      </Box>
    );
  }

  return (
    <Box>
      <Flex direction="column" alignItems="center" mt={8}>
        <Heading>{event.event_name}</Heading>
        <Text>{event.event_details}</Text>
        <Text>Location: {event.event_location}</Text>
        <Text>Date & Time: {event.event_datetime}</Text>
      </Flex>
      <Divider my={8} />
      <Stack spacing={4}>
        <Heading size="md">Tickets</Heading>
        {tickets.map((ticket) => (
          <Flex
            key={ticket.ticket_id}
            alignItems="center"
            justifyContent="space-between"
            borderWidth="1px"
            borderColor="gray.200"
            p={4}
          >
            <Box>
              <Text fontWeight="bold">{ticket.ticket_type}</Text>
              <Text>Price: ${ticket.price}</Text>
              <Text>Availability: {ticket.availability}</Text>
            </Box>
            <NumberInput
              defaultValue={0}
              min={0}
              max={ticket.availability}
              onChange={(valueString) => handleTicketSelection(ticket, parseInt(valueString))}
              width="100px"
            >
              <NumberInputField />
            </NumberInput>
          </Flex>
        ))}
      </Stack>
      <Flex direction="column" alignItems="center" mt={8}>
        <Button colorScheme="blue" onClick={handleConfirmBooking}>
          Confirm Booking
        </Button>
      </Flex>
    </Box>
  );
};

export default EventDetails;