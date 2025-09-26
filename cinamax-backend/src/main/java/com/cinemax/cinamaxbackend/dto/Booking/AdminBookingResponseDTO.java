package com.cinemax.cinamaxbackend.dto.Booking;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class AdminBookingResponseDTO {
    private Long id;
    private String userEmail;
    private String movieTitle;
    private LocalDateTime startTime;
    private List<String> seats;
    private BigDecimal totalPrice;
    private String status;
    private LocalDateTime bookingTime;
}