package com.cinemax.cinamaxbackend.controller;

import com.cinemax.cinamaxbackend.dto.Movie.MovieResponseDTO;
import com.cinemax.cinamaxbackend.service.MovieService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/movies")
@RequiredArgsConstructor
public class MovieController {

    private final MovieService movieService;

    @GetMapping()
    public ResponseEntity<Page<MovieResponseDTO>> getMovies(
            @RequestParam(defaultValue = "NOW_SHOWING") String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "6") int size
    ) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("releaseDate").descending());
        String normalized = status == null ? "NOW_SHOWING" : status.trim().toUpperCase();
        if (!normalized.equals("NOW_SHOWING") && !normalized.equals("COMING_SOON")) {
            normalized = "NOW_SHOWING";
        }
        Page<MovieResponseDTO> moviePage = movieService.getPublishedMovies(normalized, pageable);
        return ResponseEntity.ok(moviePage);
    }

    @GetMapping("/for-filter")
    public ResponseEntity<List<MovieResponseDTO>> getMoviesForFilter() {
        return ResponseEntity.ok(movieService.getMoviesForFilter());
    }
}
