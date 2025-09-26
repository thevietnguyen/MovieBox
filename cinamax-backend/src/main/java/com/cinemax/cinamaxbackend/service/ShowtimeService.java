package com.cinemax.cinamaxbackend.service;

import com.cinemax.cinamaxbackend.dto.Movie.MovieWithShowtimesDTO;
import com.cinemax.cinamaxbackend.dto.Showtime.CinemaShowtimeDTO;
import com.cinemax.cinamaxbackend.dto.Showtime.CreateShowtimeDTO;
import com.cinemax.cinamaxbackend.dto.Showtime.UpdateShowtimeDTO;
import com.cinemax.cinamaxbackend.dto.Showtime.ShowtimeResponseDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.time.LocalDate;
import java.util.List;

public interface ShowtimeService {
    ShowtimeResponseDTO create(CreateShowtimeDTO dto);
    ShowtimeResponseDTO update(Long id, UpdateShowtimeDTO dto);
    void delete(Long id);
    ShowtimeResponseDTO get(Long id);
    Page<ShowtimeResponseDTO> listForAdmin(Pageable pageable, String query, String viewMode);

    /**
     * Phương thức list dành riêng cho PUBLIC.
     * Lọc theo ngày, phim, và rạp.
     */
    Page<ShowtimeResponseDTO> listForPublic(Pageable pageable, Long movieId, Long cinemaId, LocalDate date);
    List<MovieWithShowtimesDTO> findShowtimesByCinemaAndDate(Long cinemaId, LocalDate date);
    List<CinemaShowtimeDTO> getGroupedShowtimesForMovie(Long movieId);
}
