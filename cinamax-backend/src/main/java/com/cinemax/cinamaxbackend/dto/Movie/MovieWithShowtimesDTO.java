package com.cinemax.cinamaxbackend.dto.Movie;

import com.cinemax.cinamaxbackend.dto.Showtime.PublicShowtimeDTO;
import lombok.Data;

import java.util.List;

@Data
public class MovieWithShowtimesDTO {
    private Long id;
    private String title;
    private String posterUrl;
    private List<PublicShowtimeDTO> showtimes;
}
