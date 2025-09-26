package com.cinemax.cinamaxbackend.controller;

import com.cinemax.cinamaxbackend.dto.Cinema.CinemaResponseDTO; // Sửa import
import com.cinemax.cinamaxbackend.service.CinemaService; // Sửa import
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/cinemas")
@RequiredArgsConstructor
public class CinemaController {

    private final CinemaService cinemaService;

    @GetMapping
    public ResponseEntity<List<CinemaResponseDTO>> getAllCinemas() {
        List<CinemaResponseDTO> cinemas = cinemaService.getAllPublicCinemas();
        return ResponseEntity.ok(cinemas);
    }
}