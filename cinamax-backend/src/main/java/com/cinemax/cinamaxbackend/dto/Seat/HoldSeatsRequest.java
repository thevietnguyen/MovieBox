package com.cinemax.cinamaxbackend.dto.Seat;

import java.util.List;

public record HoldSeatsRequest(Long showtimeId, List<Long> seatIds, String holdToken) {}
