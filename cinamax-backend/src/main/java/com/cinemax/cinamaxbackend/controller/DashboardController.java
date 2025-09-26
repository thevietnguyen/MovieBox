package com.cinemax.cinamaxbackend.controller;

import com.cinemax.cinamaxbackend.dto.DashboardStatsDTO;
import com.cinemax.cinamaxbackend.dto.Showtime.RecentShowtimeDTO;
import com.cinemax.cinamaxbackend.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/statistics")
    public ResponseEntity<DashboardStatsDTO> getStatistics() {
        return ResponseEntity.ok(dashboardService.getDashboardStatistics());
    }

    @GetMapping("/recent-showtimes")
    public ResponseEntity<List<RecentShowtimeDTO>> getRecentShowtimes() {
        return ResponseEntity.ok(dashboardService.getRecentShowtimes());
    }
}
