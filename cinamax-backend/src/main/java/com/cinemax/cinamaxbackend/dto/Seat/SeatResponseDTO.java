package com.cinemax.cinamaxbackend.dto.Seat;



public record SeatResponseDTO(
        Long id,
        Long roomId,
        String rowLabel,
        Integer seatNumber,
        String type
) {}