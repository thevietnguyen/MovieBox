package com.cinemax.cinamaxbackend.service;

import com.cinemax.cinamaxbackend.dto.Booking.RepayBookingResponse;

public interface BookingRepayService {
    RepayBookingResponse repayBooking(Long bookingId, String userEmail, String paymentMethod, String clientReturnUrl);
}
