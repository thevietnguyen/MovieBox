package com.cinemax.cinamaxbackend.dto.Showtime;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RecentShowtimeDTO {
    private String movieTitle;
    private String cinemaName;
    private LocalDateTime startTime;
    private long ticketsSold;
    private int roomCapacity;
}
