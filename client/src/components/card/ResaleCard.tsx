import React from 'react';
import { Box, Center, Heading, Image, Text, Stack, Link, Button } from '@chakra-ui/react';
import { Link as ReactRouterLink } from 'react-router-dom';

interface CardProps {
  title: string;
  listing_amount: number;
  ticket_numbers: string;
  resale_status: string;
  event_id: string;
}

const ResaleCard: React.FC<CardProps> = ({ title, listing_amount, ticket_numbers, resale_status, event_id }: CardProps) => {
  return (
    <Box
      maxW={'300px'}
      w={'full'}
      bg={'white'}
      boxShadow={'lg'}
      rounded={'md'}
      p={6}
      overflow={'hidden'}
      mb={4}
    >
      <Box h={'150px'} bg={'gray.100'} mb={4} rounded={'md'} overflow={'hidden'}>
        <Image
          src={'https://citynomads.com/wp-content/uploads/2023/12/header.png'}
          alt="Example"
          objectFit="cover"
          h="100%"
          w="100%"
        />
      </Box>
      <Stack spacing={2}>
        <Heading
          color={'black'}
          fontSize={'xl'}
          fontFamily={'body'}
          noOfLines={2} // Limit to 2 lines for title
          mb={2}
        >
          {title}
        </Heading>
        <Text fontSize={'lg'} color={'gray.500'} noOfLines={1}>
          Amount: ${listing_amount}
        </Text>
        <Text fontSize={'lg'} color={'gray.500'} noOfLines={1}>
          Tickets: {ticket_numbers}
        </Text>
        <Text fontSize={'lg'} color={'gray.500'} noOfLines={1}>
          Resale Status: {resale_status}
        </Text>
        <Button as={ReactRouterLink} to={`/resale/${event_id}`} colorScheme="blue" mt={4}>
          View More Details
        </Button>
      </Stack>
    </Box>
  );
};

export default ResaleCard;
