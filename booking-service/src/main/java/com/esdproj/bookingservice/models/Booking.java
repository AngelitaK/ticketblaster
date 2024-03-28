package com.esdproj.bookingservice.models;

import lombok.Getter;
import lombok.Setter;

import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;
import java.util.Date;

@Getter
@Setter
@Entity
@Table(name = "bookings")
public class Booking {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long bookingId;

    @Column(name = "event_id", nullable = false)
    private Long eventId;

    @Column(name = "payment_amount", nullable = false, precision = 7)
    private double paymentAmount;

    @Column(name = "ticket_numbers", nullable = false)
    private String ticketNumbers;  // TODO: Serialize before setting param.

    @Column(name = "payment_status")
    @Enumerated(EnumType.STRING)
    private PaymentStatus paymentStatus;

    @Column(name = "purchase_datetime", nullable = false)
    @CreationTimestamp
    private Date purchaseDateTime;

    @Column(name = "buyer_id", nullable = false)
    private Long buyerId;
}
