package com.cinemax.cinamaxbackend.dto;

import lombok.Data;
import lombok.Builder;

@Data
@Builder
public class DashboardStatsDTO {
    private long ticketsSoldToday;
    private double revenueToday;
    private long newUsersToday;
    private long nowShowingMovies;
}
