import {
  Box,
  Center,
  Heading,
  Image,
  Text,
  Stack,
  Button,
} from '@chakra-ui/react';
import { Link as ReactRouterLink } from 'react-router-dom';

interface CardProps {
  id: string;
  title: string;
  description: string;
  location: string;
  datetime: string;
  children?: React.ReactNode;
}

const Card = ({ id, title, description, location, datetime, children }: CardProps) => {
  return (
    <Center py={6} id={id} height="100%">
      <Box
        maxW={'445px'}
        maxH={'600px'}
        w={'full'}
        bg={"white"}
        boxShadow={'2xl'}
        rounded={'md'}
        p={6}
        overflow={'hidden'}>
        <Box h={'210px'} bg={'gray.100'} mt={-6} mx={-6} mb={6} pos={'relative'}>
          <Image
            src={
              'https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?ixid=MXwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHw%3D&ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80'
            }
            alt="Example"
          />
        </Box>
        <Stack>
          <Heading
            color={"black"}
            fontSize={'2xl'}
            fontFamily={'body'}>
            {title}
          </Heading>
          <Text color={'gray.500'}>
            {description}
          </Text>
        </Stack>
        <Stack mt={6} direction={'row'} spacing={4} align={'center'}>
          <Text>{datetime}</Text>
          <Text>{location}</Text>
        </Stack>
        <Button as={ReactRouterLink} to={`/events/${id}`} colorScheme="blue" mt={4}>
          View More Details
        </Button>
      </Box>
    </Center>
  )
}

export default Card;
