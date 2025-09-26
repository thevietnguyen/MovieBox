package com.cinemax.cinamaxbackend.controller;

import com.cinemax.cinamaxbackend.dto.Movie.MovieWithShowtimesDTO;
import com.cinemax.cinamaxbackend.dto.Showtime.CinemaShowtimeDTO;
import com.cinemax.cinamaxbackend.dto.Showtime.ShowtimeResponseDTO;
import com.cinemax.cinamaxbackend.service.ShowtimeService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/showtimes")
@RequiredArgsConstructor
public class ShowtimeController {
    private final ShowtimeService service;

    @GetMapping
    public Page<ShowtimeResponseDTO> list(
            Pageable pageable,
            @RequestParam(required = false) Long movieId,
            @RequestParam(required = false) Long cinemaId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        // Gọi đến phương thức dành riêng cho Public
        return service.listForPublic(pageable, movieId, cinemaId, date);
    }

    @GetMapping("/movies/{movieId}/showtimes-by-cinema")
    public ResponseEntity<List<CinemaShowtimeDTO>> getShowtimesForMovie(@PathVariable Long movieId) {
        List<CinemaShowtimeDTO> result = service.getGroupedShowtimesForMovie(movieId);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ShowtimeResponseDTO> getShowtimeDetails(@PathVariable Long id) {
        // Tái sử dụng phương thức get() đã có trong ShowtimeService
        ShowtimeResponseDTO showtimeDetails = service.get(id);
        return ResponseEntity.ok(showtimeDetails);
    }
}
