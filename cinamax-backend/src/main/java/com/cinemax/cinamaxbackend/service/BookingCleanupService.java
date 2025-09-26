package com.cinemax.cinamaxbackend.service;

import java.time.Instant;

public interface BookingCleanupService {
    int cleanupExpiredPendingBookings(Instant cutoff);
}
