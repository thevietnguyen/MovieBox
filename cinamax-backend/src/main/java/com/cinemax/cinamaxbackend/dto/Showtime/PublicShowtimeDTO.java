package com.cinemax.cinamaxbackend.dto.Showtime;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class PublicShowtimeDTO {
    private Long id;
    private LocalDateTime startTime;
    private String screenType;
}