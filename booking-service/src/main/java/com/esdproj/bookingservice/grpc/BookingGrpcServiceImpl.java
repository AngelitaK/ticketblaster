package com.esdproj.bookingservice.grpc;

// Import enums
import com.esdproj.bookingservice.booking.GrpcPaymentStatus;

// Import messages
import com.esdproj.bookingservice.booking.GrpcBooking;
import com.esdproj.bookingservice.booking.GrpcNewBooking;
import com.esdproj.bookingservice.booking.CreateBookingRequest;
import com.esdproj.bookingservice.booking.CreateBookingResponse;
import com.esdproj.bookingservice.booking.GetBookingRequest;
import com.esdproj.bookingservice.booking.GetBookingResponse;
import com.esdproj.bookingservice.booking.GetBookingsRequest;
import com.esdproj.bookingservice.booking.GetBookingsResponse;
import com.esdproj.bookingservice.booking.DeleteBookingRequest;

// Import service
import com.esdproj.bookingservice.booking.BookingManagementServiceGrpc;

import com.esdproj.bookingservice.models.PaymentStatus;
import com.esdproj.bookingservice.repositories.BookingRepository;
import com.google.protobuf.Timestamp;
import com.google.protobuf.Empty;
import io.grpc.StatusRuntimeException;
import io.grpc.stub.StreamObserver;

import com.esdproj.bookingservice.models.Booking;

import net.devh.boot.grpc.server.service.GrpcService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.OptimisticLockingFailureException;

import java.time.Instant;
import java.util.Date;
import java.util.List;
import java.util.Optional;

@GrpcService
public class BookingGrpcServiceImpl extends BookingManagementServiceGrpc.BookingManagementServiceImplBase {
    BookingRepository bookingRepository;

    @Autowired
    private BookingGrpcServiceImpl(BookingRepository bookingRepository) {
        this.bookingRepository = bookingRepository;
    }

    private static final Logger logger = LoggerFactory.getLogger(BookingGrpcServiceImpl.class);

    @Override
    public void createNewBooking(CreateBookingRequest createBookingRequest, StreamObserver<CreateBookingResponse> createBookingResponseStreamObserver) {
        Booking booking = convertGrpcNewBookingToBooking(createBookingRequest.getBooking());

        try {
            Booking savedBooking = bookingRepository.save(booking);

            GrpcBooking grpcBooking = convertBookingToGrpcBooking(savedBooking);

            CreateBookingResponse createBookingResponse = CreateBookingResponse.newBuilder()
                    .setBooking(grpcBooking)
                    .build();
            createBookingResponseStreamObserver.onNext(createBookingResponse);
            createBookingResponseStreamObserver.onCompleted();
        } catch (StatusRuntimeException | OptimisticLockingFailureException ex) {
            throw new RuntimeException("Error occurred when attempting to save gRPC booking. ", ex);
        }
    }

    @Override
    public void getBookingById(GetBookingRequest getBookingRequest, StreamObserver<GetBookingResponse> getBookingResponseStreamObserver) {
        try {
            Long bookingId = getBookingRequest.getBookingId();

            Optional<Booking> booking = bookingRepository.findById(bookingId);

            if (booking.isPresent()) {
                GrpcBooking grpcBooking = convertBookingToGrpcBooking(booking.get());

                GetBookingResponse getBookingResponse = GetBookingResponse.newBuilder()
                        .setBooking(grpcBooking)
                        .build();
                getBookingResponseStreamObserver.onNext(getBookingResponse);
                getBookingResponseStreamObserver.onCompleted();
            } else {
                throw new RuntimeException("Booking with ID " + bookingId + " does not exist!");
            }
        } catch (StatusRuntimeException | IllegalArgumentException ex) {
            throw new RuntimeException("Error occurred when attempting to get gRPC booking. ", ex);
        }
    }

    @Override
    public void getBookingsByUser(GetBookingsRequest getBookingsRequest, StreamObserver<GetBookingsResponse> getBookingsResponseStreamObserver) {
        try {
            Long userId = getBookingsRequest.getBuyerId();

            Optional<List<Booking>> bookings = bookingRepository.findByUserId(userId);

            if (bookings.isPresent()) {
                List<Booking> userBookings = bookings.get();
                List<GrpcBooking> grpcBookings = userBookings.stream()
                        .map(this::convertBookingToGrpcBooking)
                        .toList();

                GetBookingsResponse getBookingsResponse = GetBookingsResponse.newBuilder()
                        .addAllBookings(grpcBookings)
                        .build();
                getBookingsResponseStreamObserver.onNext(getBookingsResponse);
                getBookingsResponseStreamObserver.onCompleted();
            } else {
                throw new RuntimeException("User with ID " + userId + " has not made any bookings yet. ");
            }
        } catch (StatusRuntimeException | IllegalArgumentException ex) {
            throw new RuntimeException("Error occurred when attempting to get gRPC booking by user ID. ", ex);
        }
    }

    @Override
    public void deleteBooking(DeleteBookingRequest deleteBookingRequest, StreamObserver<Empty> deleteBookingResponseStreamObserver) {
        try {
            Long bookingId = deleteBookingRequest.getBookingId();

            bookingRepository.deleteById(bookingId);

            Empty empty = Empty.newBuilder()
                    .build();
            deleteBookingResponseStreamObserver.onNext(empty);
            deleteBookingResponseStreamObserver.onCompleted();
        } catch (IllegalArgumentException ex) {
            throw new RuntimeException("Error occurred when attempting to delete gRPC booking. ", ex);
        }
    }

    private Booking convertGrpcNewBookingToBooking(GrpcNewBooking grpcNewBooking) {
        Booking booking = new Booking();
        booking.setEventId(grpcNewBooking.getEventId());
        booking.setPaymentAmount(grpcNewBooking.getPaymentAmount());
        booking.setTicketNumbers(grpcNewBooking.getTicketNumbers());
        booking.setPaymentStatus(convertGrpcPaymentStatusToPaymentStatus(grpcNewBooking.getPaymentStatus()));
        booking.setPurchaseDateTime(convertGoogleTimestampToDate(grpcNewBooking.getTimestamp()));
        booking.setBuyerId(grpcNewBooking.getBuyerId());

        return booking;
    }

    private GrpcBooking convertBookingToGrpcBooking(Booking booking) {
        GrpcBooking.Builder grpcBooking = GrpcBooking.newBuilder();
        grpcBooking.setBookingId(booking.getBookingId());
        grpcBooking.setEventId(booking.getEventId());
        grpcBooking.setPaymentAmount(booking.getPaymentAmount());
        grpcBooking.setTicketNumbers(booking.getTicketNumbers());
        grpcBooking.setPaymentStatus(convertPaymentStatusToGrpcPaymentStatus(booking.getPaymentStatus()));
        grpcBooking.setTimestamp(convertDateToGoogleTimestamp(booking.getPurchaseDateTime()));
        grpcBooking.setBuyerId(booking.getBuyerId());

        return grpcBooking.build();
    }

    private GrpcPaymentStatus convertPaymentStatusToGrpcPaymentStatus(PaymentStatus paymentStatus) {
        return GrpcPaymentStatus.valueOf(paymentStatus.name());
    }

    private PaymentStatus convertGrpcPaymentStatusToPaymentStatus(GrpcPaymentStatus grpcPaymentStatus) {
        return PaymentStatus.valueOf(grpcPaymentStatus.name());
    }

    private Timestamp convertDateToGoogleTimestamp(Date date) {
        Instant instant = date.toInstant();

        return Timestamp.newBuilder()
                .setSeconds(instant.getEpochSecond())
                .setNanos(instant.getNano())
                .build();
    }

    private Date convertGoogleTimestampToDate(Timestamp timestamp) {
        long epochSecond = timestamp.getSeconds();
        int nanoseconds = timestamp.getNanos();

        Instant instant = Instant.ofEpochSecond(epochSecond, nanoseconds);
        return Date.from(instant);
    }
}
