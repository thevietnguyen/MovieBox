package com.cinemax.cinamaxbackend.controller;

import com.cinemax.cinamaxbackend.dto.Seat.HoldSeatsRequest;
import com.cinemax.cinamaxbackend.service.SeatHoldService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;

import java.time.Duration;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/showtimes/{showtimeId}/holds")
@RequiredArgsConstructor
public class SeatHoldController {
    private final SeatHoldService seatHoldService;
    private final SimpMessagingTemplate ws;
    @Value("${app.seat.hold.ttl-ms:180000}") long holdTtlMs;

    @PostMapping
    public ResponseEntity<?> hold(@PathVariable Long showtimeId, @RequestBody HoldSeatsRequest req) {
        String token = (req.holdToken() != null && !req.holdToken().isBlank())
                ? req.holdToken() : UUID.randomUUID().toString();
        boolean ok = seatHoldService.holdSeats(showtimeId, req.seatIds(), token, Duration.ofMillis(holdTtlMs));
        if (!ok) return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("message","Seat conflict"));
        // broadcast
        ws.convertAndSend("/topic/showtimes/" + showtimeId, Map.of("type","SEAT_HELD","seatIds",req.seatIds(), "token", token));
        return ResponseEntity.ok(Map.of("holdToken", token, "expiresInMs", holdTtlMs));
    }

    @PatchMapping("/renew")
    public ResponseEntity<?> renew(@PathVariable Long showtimeId, @RequestBody HoldSeatsRequest req) {
        seatHoldService.renew(showtimeId, req.seatIds(), req.holdToken(), Duration.ofMillis(holdTtlMs));
        return ResponseEntity.ok(Map.of("status", "success", "message", "Hold renewed successfully"));
    }

    @DeleteMapping
    public ResponseEntity<?> release(@PathVariable Long showtimeId, @RequestBody HoldSeatsRequest req) {
        seatHoldService.releaseSeats(showtimeId, req.seatIds(), req.holdToken());
        ws.convertAndSend("/topic/showtimes/" + showtimeId, Map.of("type","SEAT_RELEASED","seatIds",req.seatIds()));
        return ResponseEntity.noContent().build();
    }
}
