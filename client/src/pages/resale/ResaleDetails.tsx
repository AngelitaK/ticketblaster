import React from 'react';
import { Box, Heading, Text, Button } from '@chakra-ui/react';


//const ResaleDetails: React.FC<ResaleDetailsProps> = ({ event_id, listing }) => {
  // const { listingId } = useParams<{ listingId: string }>();
  // const [listing, setListing] = useState<ListingData | null>(null);

  // useEffect(() => {
  //   // Fetch listing details based on listingId
  //   const fetchListingDetails = async () => {
  //     try {
  //       const response = await fetch(`http://resale-microservice/api/listings/${listingId}`);
  //       if (!response.ok) {
  //         throw new Error('Failed to fetch listing details');
  //       }
  //       const data = await response.json();
  //       setListing(data);
  //     } catch (error) {
  //       console.error('Error fetching listing details:', error);
  //     }
  //   };

  //   fetchListingDetails();
  // }, [listingId]);
const ResaleDetails = () => {
  // Sample listing data
  const sampleListing = {
    listing_id: 1,
    event_id: 101,
    event_title: 'Concert',
    listing_amount: 150,
    ticket_numbers: 'A123, A124',
    resale_status: 'Active',
    payment_status: '',
    seller_id: 123,
    buyer_id: 456,
  };

  const handleConfirmBooking = () => {
    // Handle confirm booking logic
    
  };

  return (
    <Box>
      <Heading as="h1" mb={4}>{sampleListing.event_title} Details</Heading>
      <Box borderWidth="1px" borderRadius="md" p={4}>
        <Heading as="h2" size="md">{sampleListing.event_title}</Heading>
        <Text>Amount: ${sampleListing.listing_amount}</Text>
        <Text>Ticket Numbers: {sampleListing.ticket_numbers}</Text>
        <Text>Resale Status: {sampleListing.resale_status}</Text>
        <Button colorScheme="blue" mt={4} onClick={handleConfirmBooking}>
          Confirm Booking
        </Button>
      </Box>
    </Box>
  );
};

export default ResaleDetails;
