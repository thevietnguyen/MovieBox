package com.cinemax.cinamaxbackend.service.impl;

import com.cinemax.cinamaxbackend.entity.Booking;
import com.cinemax.cinamaxbackend.repository.BookingRepository;
import com.cinemax.cinamaxbackend.repository.TicketRepository;
import com.cinemax.cinamaxbackend.service.BookingCleanupService;
import com.cinemax.cinamaxbackend.service.SeatHoldService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.ArrayList;

@Slf4j
@Service
@RequiredArgsConstructor
public class BookingCleanupServiceImpl implements BookingCleanupService {

    private final BookingRepository bookingRepository;
    private final TicketRepository ticketRepository;
    private final SeatHoldService seatHoldService;

    @Value("${app.booking.cleanup.batch-size:200}")
    private int batchSize;

    @Transactional // 1 transaction / 1 lần gọi; nếu muốn “mỏng” hơn, chuyển vào vòng lặp và dùng REQUIRES_NEW
    @Override
    public int cleanupExpiredPendingBookings(Instant cutoff) {
        int total = 0;
        ZoneId zone = ZoneId.systemDefault(); // "Asia/Bangkok" trong máy bạn
        LocalDateTime cutoffLdt = LocalDateTime.ofInstant(cutoff, zone);
        while (true) {
            Pageable pageable = PageRequest.of(0, batchSize); // luôn lấy “page 0” vì sau khi save trạng thái đã thay đổi
            var batch = bookingRepository.findByStatusAndBookingTimeBeforeOrderByBookingTimeAsc(
                    Booking.BookingStatus.UNPAID, cutoffLdt, pageable
            );
            if (batch.isEmpty()) break;

            for (Booking b : batch) {
                try {
                    // an toàn: nếu vì lý do gì đã tạo ticket nhưng status chưa cập nhật → bỏ qua
                    if (ticketRepository.existsByBookingId(b.getId())) {
                        log.warn("Skip cleanup booking {}: tickets already exist", b.getId());
                        continue;
                    }

                    var reserved = new ArrayList<>(b.getReservedSeatIds() == null ? new ArrayList<Long>() : b.getReservedSeatIds());
                    if (!reserved.isEmpty()) {
                        seatHoldService.forceRelease(b.getShowtime().getId(), reserved);
                        b.getReservedSeatIds().clear(); // xóa element-collection
                    }

                    b.setStatus(Booking.BookingStatus.CANCELLED);
                    // Nếu entity của bạn có field cancelledAt thì set thêm:
                    // b.setCancelledAt(Instant.now());

                    bookingRepository.save(b);
                    total++;
                } catch (Exception e) {
                    log.error("Cleanup failed for booking {}", b.getId(), e);
                }
            }

            // nếu lô < batchSize là hết data cho lần chạy này
            if (batch.size() < batchSize) break;
        }

        log.info("BookingCleanupService: cancelled {} expired UNPAID bookings (cutoff = {})", total, cutoff);
        return total;
    }
}