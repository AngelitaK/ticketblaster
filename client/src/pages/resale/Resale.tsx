import React, { useEffect, useState } from 'react';
import { Box, Flex, Heading } from '@chakra-ui/react';
import ResaleCard from '~components/card/ResaleCard';
import axios from 'axios'; 
import { ListingData } from '~types/data';

const Resale: React.FC = () => {
  const [listings, setListings] = useState<ListingData[]>([]);

  useEffect(() => {
    const fetchListings = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/api/v1/resale/get_all_listings`);
        console.log('API Response:', response.data); // Check the structure of the API response
        setListings(response.data.data.listings || []); // Set listings to an empty array if response.data.data.listings is undefined
      } catch (error) {
        console.error('Error fetching listings:', error);
      }
    };

    fetchListings();
  }, []);

  console.log('Listings:', listings); // Check the listings state

  return (
    <Box p="4">
      <Heading as="h1" mb="4" textAlign="center">Resale Listings</Heading>
      <Flex flexWrap="wrap">
        {listings.length > 0 ? (
          listings.map((listing) => (
            <ResaleCard
              key={listing.listing_id}
              title={listing.event_title}
              listing_amount={listing.listing_amount}
              ticket_numbers={listing.ticket_numbers}
              resale_status={listing.resale_status}
              event_id={listing.event_id}
            />
          ))
        ) : (
          <Box>No listings available.</Box>
        )}
      </Flex>
    </Box>
  );
};

export default Resale;
