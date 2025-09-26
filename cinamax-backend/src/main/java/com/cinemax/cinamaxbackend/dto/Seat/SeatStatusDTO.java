package com.cinemax.cinamaxbackend.dto.Seat;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class SeatStatusDTO {
    private Long seatId;
    private String rowLabel;
    private Integer seatNumber;
    private String status;
}