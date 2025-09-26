package com.cinemax.cinamaxbackend.dto.Booking;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.List;

public record BookingRequestDTO(
        @NotNull Long showtimeId,
        @NotEmpty List<Long> seatIds,
        @NotBlank String paymentMethod,
        String clientReturnUrl,
        @NotBlank String holdToken
) {}