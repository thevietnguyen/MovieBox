package com.cinemax.cinamaxbackend.repository;

import com.cinemax.cinamaxbackend.entity.Booking;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<Booking, Long> {
    @Query("SELECT b FROM Booking b JOIN b.user u JOIN b.showtime s JOIN s.movie m " +
            "WHERE LOWER(u.email) LIKE LOWER(CONCAT('%', :query, '%')) " +
            "OR LOWER(m.title) LIKE LOWER(CONCAT('%', :query, '%'))")
    Page<Booking> searchByEmailOrMovieTitle(@Param("query") String query, Pageable pageable);
    Optional<Booking> findByTransactionId(String transactionId);
    List<Booking> findByUserEmailOrderByBookingTimeDesc(String userEmail);
    List<Booking> findByStatusAndBookingTimeBeforeOrderByBookingTimeAsc(
            Booking.BookingStatus status, java.time.LocalDateTime cutoff, Pageable pageable
    );
}