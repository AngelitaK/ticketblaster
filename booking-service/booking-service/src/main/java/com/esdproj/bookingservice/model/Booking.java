package com.esdproj.bookingservice.model;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "t_bookings")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Booking {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long bookingId;
    private Long userId;
    private Long eventId;
    private Long ticketId;
    private int numberOfTickets;
    private double totalPrice;
    private String paymentStatus;
    private String bookingStatus;
    private LocalDateTime bookingDateTime;
}