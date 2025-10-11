package com.cinemax.cinamaxbackend.dto.Booking;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.List;

public record CounterBookingRequestDTO(
        @NotNull Long showtimeId,
        @NotEmpty List<Long> seatIds,
        @NotBlank String holdToken
) {}