package com.cinemax.cinamaxbackend.dto.Booking;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class RepayBookingResponse {
    private Long bookingId;
    private String paymentMethod;
    private String paymentUrl;
}