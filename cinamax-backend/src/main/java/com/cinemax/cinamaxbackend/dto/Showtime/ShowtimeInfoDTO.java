package com.cinemax.cinamaxbackend.dto.Showtime;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ShowtimeInfoDTO {
    private Long showtimeId;
    private LocalDateTime startTime;
}