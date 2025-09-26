package com.cinemax.cinamaxbackend.dto.Showtime;

import lombok.Data;
import java.util.List;
import java.util.Map;

@Data
public class CinemaShowtimeDTO {
    private Long cinemaId;
    private String cinemaName;
    private String cinemaAddress;
    private Map<String, List<ShowtimeInfoDTO>> showtimesByDate;
}