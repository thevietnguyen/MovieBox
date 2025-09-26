package com.cinemax.cinamaxbackend.dto.Booking;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class BookingResponseDTO {
    private Long id;
    private String movieTitle;
    private LocalDateTime showtime;
    private String cinemaName;
    private String roomName;
    private List<String> seats;
    private BigDecimal totalPrice;
    private LocalDateTime bookingTime;
    private String status;
    private String paymentUrl;
}