package com.cinemax.cinamaxbackend.dto.Booking;

import lombok.Data;

@Data
public class RepayBookingRequest {
    private String paymentMethod;
    private String clientReturnUrl;
}
