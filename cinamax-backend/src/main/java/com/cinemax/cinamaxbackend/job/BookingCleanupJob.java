package com.cinemax.cinamaxbackend.job;

import com.cinemax.cinamaxbackend.service.BookingCleanupService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.Instant;

@Slf4j
@Component
@RequiredArgsConstructor
public class BookingCleanupJob {

    private final BookingCleanupService cleanupService;

    @Value("${app.seat.pending.ttl-ms:600000}")
    private long pendingTtlMs;

    @Value("${app.booking.cleanup.grace-ms:120000}")
    private long graceMs;

    // Mặc định: chạy theo cron; có thể đổi sang fixedDelayString nếu thích
    @Scheduled(cron = "${app.booking.cleanup.cron:0 */2 * * * *}")
    public void run() {
        Instant cutoff = Instant.now().minusMillis(pendingTtlMs + graceMs);
        int n = cleanupService.cleanupExpiredPendingBookings(cutoff);
        if (n > 0) {
            log.info("BookingCleanupJob done: {} bookings cancelled (cutoff={})", n, cutoff);
        }
    }
}
