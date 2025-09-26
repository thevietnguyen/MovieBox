package com.cinemax.cinamaxbackend.controller;

import com.cinemax.cinamaxbackend.dto.Booking.RepayBookingRequest;
import com.cinemax.cinamaxbackend.dto.Booking.RepayBookingResponse;
import com.cinemax.cinamaxbackend.service.BookingRepayService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.annotation.CurrentSecurityContext;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
public class BookingRepayController {

    private final BookingRepayService repayService;

    @PostMapping("/{bookingId}/repay")
    public ResponseEntity<RepayBookingResponse> repay(
            @PathVariable Long bookingId,
            @RequestBody RepayBookingRequest req,
            @CurrentSecurityContext(expression = "authentication.name") String userEmail
    ) {
        var res = repayService.repayBooking(bookingId, userEmail, req.getPaymentMethod(), req.getClientReturnUrl());
        return ResponseEntity.ok(res);
    }
}

