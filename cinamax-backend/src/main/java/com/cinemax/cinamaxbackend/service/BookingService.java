package com.cinemax.cinamaxbackend.service;


import com.cinemax.cinamaxbackend.dto.Booking.*;
import com.cinemax.cinamaxbackend.dto.Seat.SeatStatusDTO;
import com.cinemax.cinamaxbackend.entity.Booking;
import com.cinemax.cinamaxbackend.entity.User;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface BookingService {
//    List<SeatStatusDTO> getSeatStatusForShowtime(Long showtimeId);
    BookingResponseDTO createBooking(BookingRequestDTO bookingRequestDTO, User user);
    Page<AdminBookingResponseDTO> listBookings(Pageable pageable, String query);
    Booking findBookingById(Long bookingId);
    Booking  confirmVnpayBooking(String transactionId);
    void confirmZaloPayBooking(Long bookingId);
//    BookingResponseDTO confirmPayAtCounter(Long bookingId);
    List<BookingHistoryDTO> getBookingHistoryByUserEmail(String userEmail);
    BookingResponseDTO createBookingAtCounter(CounterBookingRequestDTO request, User staff);
}