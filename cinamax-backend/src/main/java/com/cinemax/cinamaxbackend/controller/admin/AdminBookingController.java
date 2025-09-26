package com.cinemax.cinamaxbackend.controller.admin;

import com.cinemax.cinamaxbackend.dto.Booking.AdminBookingResponseDTO;
import com.cinemax.cinamaxbackend.dto.Booking.BookingResponseDTO;
import com.cinemax.cinamaxbackend.dto.Booking.CounterBookingRequestDTO;
import com.cinemax.cinamaxbackend.entity.User;
import com.cinemax.cinamaxbackend.service.BookingService;
import com.cinemax.cinamaxbackend.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/bookings")
@RequiredArgsConstructor
public class AdminBookingController {

    private final BookingService bookingService;

    private final UserService userService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
    public ResponseEntity<Page<AdminBookingResponseDTO>> getAllBookings(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String query
    ) {
        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(bookingService.listBookings(pageable, query));
    }

//    @PostMapping("/{bookingId}/confirm-payment")
//    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF')") // Cả ADMIN và STAFF đều có thể xác nhận
//    public ResponseEntity<BookingResponseDTO> confirmPayment(@PathVariable Long bookingId) {
//        return ResponseEntity.ok(bookingService.confirmPayAtCounter(bookingId));
//    }

    @PostMapping("/create-at-counter")
    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
    public ResponseEntity<BookingResponseDTO> createBookingAtCounter(@Valid @RequestBody CounterBookingRequestDTO request) {
        User staffUser = userService.getCurrentAuthenticatedUser();
        BookingResponseDTO bookingResponse = bookingService.createBookingAtCounter(request, staffUser);
        return new ResponseEntity<>(bookingResponse, HttpStatus.CREATED);
    }
}