package com.cinemax.cinamaxbackend.repository;

import com.cinemax.cinamaxbackend.entity.Booking;
import com.cinemax.cinamaxbackend.entity.Ticket;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

public interface TicketRepository extends JpaRepository<Ticket, Long> {

    @Query("SELECT t.seat.id FROM Ticket t WHERE t.showtime.id = :showtimeId")
    Set<Long> findBookedSeatIdsByShowtimeId(@Param("showtimeId") Long showtimeId);

    boolean existsByShowtimeIdAndSeatIdIn(Long showtimeId, List<Long> seatIds);

    @Query("SELECT SUM(b.totalPrice) FROM Ticket t JOIN t.booking b WHERE b.status = :status AND b.bookingTime BETWEEN :start AND :end")
    Double sumRevenueByStatusAndCreatedAtBetween(
            @Param("status") Booking.BookingStatus status,
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end
    );

    // SỬA LỖI Ở ĐÂY: Thay tên phương thức để trỏ đúng đến 'booking.bookingTime'
    long countByBooking_StatusAndBooking_BookingTimeBetween(Booking.BookingStatus status, LocalDateTime start, LocalDateTime end);
    long countByShowtimeIdAndBooking_Status(Long showtimeId, Booking.BookingStatus status);
    boolean existsByBookingId(Long bookingId);
}