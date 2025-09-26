package com.cinemax.cinamaxbackend.service.impl;


import com.cinemax.cinamaxbackend.dto.Booking.RepayBookingResponse;
import com.cinemax.cinamaxbackend.entity.Booking;
import com.cinemax.cinamaxbackend.repository.BookingRepository;
import com.cinemax.cinamaxbackend.repository.TicketRepository;
import com.cinemax.cinamaxbackend.service.BookingRepayService;
import com.cinemax.cinamaxbackend.service.SeatHoldService;
import com.cinemax.cinamaxbackend.service.VNPayService;
import com.cinemax.cinamaxbackend.service.ZaloPayService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;
import org.springframework.beans.factory.annotation.Value;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class BookingRepayServiceImpl implements BookingRepayService {

    private final BookingRepository bookingRepository;
    private final TicketRepository ticketRepository;
    private final SeatHoldService seatHoldService;
    private final VNPayService vnPayService;
    private final ZaloPayService zaloPayService;
    @Value("${app.seat.pending.ttl-ms:600000}") // 10 phút mặc định
    private long pendingTtlMs;

    @Override
    @Transactional
    public RepayBookingResponse repayBooking(Long bookingId, String userEmail, String paymentMethod, String clientReturnUrl) {
        Booking b = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new IllegalArgumentException("Booking not found"));

        if (b.getUser() == null || !Objects.equals(b.getUser().getEmail(), userEmail)) {
            throw new IllegalStateException("Forbidden");
        }
        if (b.getStatus() != Booking.BookingStatus.UNPAID) {
            throw new IllegalStateException("Booking is not UNPAID");
        }
        List<Long> seatIds = b.getReservedSeatIds();
        if (seatIds == null || seatIds.isEmpty()) {
            throw new IllegalStateException("No seats reserved in this booking");
        }

        Long showtimeId = b.getShowtime().getId();
        if (ticketRepository.existsByShowtimeIdAndSeatIdIn(showtimeId, seatIds)) {
            throw new IllegalStateException("Some seats are already booked");
        }
        Duration ttl = Duration.ofMillis(pendingTtlMs);
        boolean held = false;
        String oldToken = b.getHoldToken();

// 1) Nếu toàn bộ ghế vẫn do token cũ giữ -> gia hạn TTL
        if (oldToken != null && !oldToken.isBlank()
                && seatHoldService.allHeldByToken(showtimeId, seatIds, oldToken)) {
            seatHoldService.renew(showtimeId, seatIds, oldToken, ttl); // extend TTL
            held = true;
        }

// 2) Nếu không còn giữ bởi token cũ -> thử token mới
        if (!held) {
            if (ticketRepository.existsByShowtimeIdAndSeatIdIn(showtimeId, seatIds)) {
                throw new IllegalStateException("Some seats are already booked");
            }
            String newHoldToken = "repay-" + UUID.randomUUID();
            held = seatHoldService.holdSeats(showtimeId, seatIds, newHoldToken, ttl); // Lua sẽ thành công nếu ghế đang rảnh
            if (held) {
                b.setHoldToken(newHoldToken);
            }
        }

// 3) Nếu vẫn không giữ được -> đang bị người khác hold tạm
        if (!held) {
            boolean anyTakenNow = ticketRepository.existsByShowtimeIdAndSeatIdIn(showtimeId, seatIds);
            log.warn("Repay hold failed: booking={}, showtime={}, seats={}, oldToken={}, takenNow={}",
                    b.getId(), showtimeId, seatIds, oldToken, anyTakenNow);
            if (anyTakenNow) throw new IllegalStateException("Some seats are already booked");
            throw new IllegalStateException("Seats are temporarily unavailable. Please try again.");
        }

        b.setBookingTime(LocalDateTime.now());
        String method = (paymentMethod == null) ? "VNPAY" : paymentMethod.trim().toUpperCase();
        String paymentUrl;

        switch (method) {
            case "VNPAY": {
                String txnRef = (System.currentTimeMillis() / 1000) + "" + b.getId();
                b.setTransactionId(txnRef);

                bookingRepository.save(b);
                HttpServletRequest req = null;
                var attrs = RequestContextHolder.getRequestAttributes();
                if (attrs instanceof ServletRequestAttributes sra) {
                    req = sra.getRequest();
                }
                if (req == null) {
                    throw new IllegalStateException("No HTTP request context available");
                }
                String returnUrl = (clientReturnUrl != null && !clientReturnUrl.isBlank())
                        ? clientReturnUrl
                        : "http://localhost:63342/movieUIDemo/pages/booking-result.html";

                paymentUrl = vnPayService.createPaymentUrl(b, req, returnUrl);
                break;
            }
            case "ZALOPAY": {
                bookingRepository.save(b);
                try {
                    Map<String, Object> zalo = zaloPayService.createZaloPayOrder(b);
                    Object url = zalo.get("order_url");
                    if (url == null) url = zalo.get("orderurl");
                    if (url == null) {
                        throw new IllegalStateException("ZaloPay did not return order_url");
                    }
                    paymentUrl = url.toString();
                } catch (Exception e) {
                    throw new IllegalStateException("Failed to create ZaloPay order: " + e.getMessage(), e);
                }
                break;
            }
            default:
                throw new IllegalArgumentException("Unsupported payment method");
        }

        return new RepayBookingResponse(b.getId(), method, paymentUrl);
    }

}

