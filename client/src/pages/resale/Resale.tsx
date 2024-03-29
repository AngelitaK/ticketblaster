import React, { useEffect, useState } from 'react';
import { Box, Flex, Heading } from '@chakra-ui/react';
import ResaleCard from '~components/card/ResaleCard';
import axios from 'axios'; 
import { ListingData } from '~types/data';


const Resale: React.FC = () => {
  const [selectedListing, setSelectedListing] = useState<ListingData | null>(null);
  const listings: ListingData[] = [
    {
      listing_id: 1,
      event_id: 101,
      event_title: 'Concert',
      listing_amount: 50,
      ticket_numbers: 'A123, A124',
      resale_status: 'Active',
      payment_status: '',
      seller_id: 123,
      buyer_id: 456,
    },
    {
      listing_id: 2,
      event_id: 102,
      event_title: 'Sports Game',
      listing_amount: 70,
      ticket_numbers: 'B456, B457, B458',
      resale_status: 'Sold',
      payment_status: 'Paid',
      seller_id: 789,
      buyer_id: 321,
    },
    {
      listing_id: 3,
      event_id: 103,
      event_title: 'Theater Show',
      listing_amount: 60,
      ticket_numbers: 'C789',
      resale_status: 'Active',
      payment_status: '',
      seller_id: 654,
      buyer_id: 987,
    },
    {
      listing_id: 4,
      event_id: 104,
      event_title: 'Conference',
      listing_amount: 55,
      ticket_numbers: 'D101, D102',
      resale_status: 'Active',
      payment_status: '',
      seller_id: 876,
      buyer_id: 543,
    },
    {
      listing_id: 5,
      event_id: 105,
      event_title: 'Festival',
      listing_amount: 80,
      ticket_numbers: 'E203, E204, E205',
      resale_status: 'Sold',
      payment_status: 'Paid',
      seller_id: 234,
      buyer_id: 678,
    },
    {
      listing_id: 6,
      event_id: 106,
      event_title: 'Comedy Show',
      listing_amount: 65,
      ticket_numbers: 'F306, F307',
      resale_status: 'Active',
      payment_status: '',
      seller_id: 432,
      buyer_id: 765,
    },
    {
      listing_id: 7,
      event_id: 107,
      event_title: 'Exhibition',
      listing_amount: 40,
      ticket_numbers: 'G408, G409, G410',
      resale_status: 'Sold',
      payment_status: 'Paid',
      seller_id: 987,
      buyer_id: 234,
    },
    {
      listing_id: 8,
      event_id: 108,
      event_title: 'Dance Performance',
      listing_amount: 75,
      ticket_numbers: 'H511, H512, H513',
      resale_status: 'Active',
      payment_status: '',
      seller_id: 345,
      buyer_id: 876,
    },
  ];
  const handleListingSelect = (listing: ListingData) => {
    setSelectedListing(listing);
  };

  // use below code when connection with db is established
  // const [listings, setListings] = useState<ListingData[]>([]);

  // useEffect(() => {
  //   const fetchListings = async () => {
  //     try {
  //       const response = await axios.get('api_url');
  //       setListings(response.data);
  //     } catch (error) {
  //       console.error('Error fetching listings:', error);
  //     }
  //   };

  //   fetchListings();
  // }, []);

  return (
    <Box p="4">
      <Heading as="h1" mb="4" textAlign="center">Resale Listings</Heading>
      <Flex flexWrap="wrap">
        {listings.map((listing) => (
          <ResaleCard
            key={listing.listing_id}
            title={listing.event_title}
            listing_amount={listing.listing_amount}
            ticket_numbers={listing.ticket_numbers}
            resale_status={listing.resale_status}
            event_id={listing.event_id}
          />
        ))}
      </Flex>
    </Box>
  );

};

export default Resale;
