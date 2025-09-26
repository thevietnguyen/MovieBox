package com.cinemax.cinamaxbackend.controller;

import com.cinemax.cinamaxbackend.dto.Booking.BookingHistoryDTO;
import com.cinemax.cinamaxbackend.dto.Booking.BookingRequestDTO;
import com.cinemax.cinamaxbackend.dto.Booking.BookingResponseDTO;
import com.cinemax.cinamaxbackend.dto.Seat.SeatStatusDTO;
import com.cinemax.cinamaxbackend.entity.Booking;
import com.cinemax.cinamaxbackend.entity.User;
import com.cinemax.cinamaxbackend.properties.VNPayProperties;
import com.cinemax.cinamaxbackend.service.*;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import jakarta.servlet.http.HttpServletRequest;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
public class BookingController {

    private final BookingService bookingService;
    private final UserService userService;

    private final ZaloPayService zaloPayService;

    private final VNPayService vnPayService;

    private final SeatService seatService;
    private final VNPayProperties vnPayProperties;

    private final Logger log = org.slf4j.LoggerFactory.getLogger(BookingController.class);

    @GetMapping("/showtimes/{showtimeId}/seats")
//    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    public ResponseEntity<List<SeatStatusDTO>> getSeatStatus(@PathVariable Long showtimeId) {
        return ResponseEntity.ok(seatService.getSeatStatusForShowtime(showtimeId));
    }

    @PostMapping("/create")
    @PreAuthorize("hasAnyRole('USER', 'ADMIN', 'STAFF')")
    public ResponseEntity<?> createBooking(@Valid @RequestBody BookingRequestDTO request, HttpServletRequest httpServletRequest) {
        String userEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        User currentUser = userService.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found for email: " + userEmail));

        // Bước 1: Gọi service để tạo booking. Lưu ý: không truyền httpServletRequest nữa
        BookingResponseDTO bookingDto = bookingService.createBooking(request, currentUser);

        // Bước 2: Lấy lại đối tượng Booking đầy đủ từ DB
        Booking booking = bookingService.findBookingById(bookingDto.getId());

        try {
            if ("ONLINE_VNPAY".equalsIgnoreCase(request.paymentMethod())) {

                String vnpReturnUrl = vnPayProperties.getReturnUrl();
                String paymentUrl = vnPayService.createPaymentUrl(booking, httpServletRequest, vnpReturnUrl);
                bookingDto.setPaymentUrl(paymentUrl);
                return ResponseEntity.ok(bookingDto);

            } else if ("ONLINE_ZALOPAY".equalsIgnoreCase(request.paymentMethod())) {
                Map<String, Object> zaloPayResponse = zaloPayService.createZaloPayOrder(booking);
                return ResponseEntity.ok(zaloPayResponse);
            } else {
                log.warn("Invalid payment method received: {}", request.paymentMethod());
                return ResponseEntity.badRequest().body(Map.of("message", "Phương thức thanh toán không hợp lệ."));
            }
        } catch (Exception e) {
            log.error("Failed to create online payment order for booking ID {}", booking.getId(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to create payment order."));
        }
    }

    @GetMapping("/{bookingId}/status")
    public ResponseEntity<Map<String, String>> getBookingStatus(@PathVariable Long bookingId) {
        Booking booking = bookingService.findBookingById(bookingId);
        return ResponseEntity.ok(Map.of("status", booking.getStatus().name()));
    }

    @GetMapping("/my-history")
    public ResponseEntity<List<BookingHistoryDTO>> getMyBookingHistory() {
        String userEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        List<BookingHistoryDTO> history = bookingService.getBookingHistoryByUserEmail(userEmail);
        return ResponseEntity.ok(history);
    }

}