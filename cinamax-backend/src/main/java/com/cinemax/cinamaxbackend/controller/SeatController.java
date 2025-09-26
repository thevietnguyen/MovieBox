package com.cinemax.cinamaxbackend.controller;

import com.cinemax.cinamaxbackend.dto.Seat.SeatStatusDTO;
import com.cinemax.cinamaxbackend.service.SeatService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/seats")
@RequiredArgsConstructor
public class SeatController {

    private final SeatService seatService;

    @GetMapping("/showtime/{showtimeId}")
    public ResponseEntity<List<SeatStatusDTO>> getSeatStatus(@PathVariable Long showtimeId) {
        return ResponseEntity.ok(seatService.getSeatStatusForShowtime(showtimeId));
    }
}