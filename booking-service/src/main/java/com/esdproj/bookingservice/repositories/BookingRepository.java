package com.esdproj.bookingservice.repositories;

import com.esdproj.bookingservice.models.Booking;
import jakarta.persistence.MappedSuperclass;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<Booking,Long> {
//    @Query(value = "INSERT INTO bookings (event_id, payment_amount, ticket_numbers, payment_status, purchase_datetime, buyer_id) VALUES (?2, ?3, ?4, ?5, ?6, ?7)", nativeQuery = true)
//    Booking saveBooking(Booking booking);

    @Query(value = "SELECT * FROM bookings WHERE buyer_id = ?1", nativeQuery = true)
    Optional<List<Booking>> findByUserId(Long userId);

    @Query(value = "SELECT * FROM bookings WHERE buyer_id = ?1 ORDER BY booking_id LIMIT ?2 OFFSET ?3", nativeQuery = true)
    Optional<List<Booking>> findByUserIdAndPage(Long userId, int limit, Long offsetAmount);
}
