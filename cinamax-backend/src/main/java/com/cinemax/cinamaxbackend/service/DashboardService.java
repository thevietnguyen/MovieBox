package com.cinemax.cinamaxbackend.service;

import com.cinemax.cinamaxbackend.dto.DashboardStatsDTO;
import com.cinemax.cinamaxbackend.dto.Showtime.RecentShowtimeDTO;
import com.cinemax.cinamaxbackend.entity.Booking;
import com.cinemax.cinamaxbackend.entity.Showtime;
import com.cinemax.cinamaxbackend.enums.MovieStatus;
import com.cinemax.cinamaxbackend.enums.Role;
import com.cinemax.cinamaxbackend.repository.MovieRepository;
import com.cinemax.cinamaxbackend.repository.ShowtimeRepository;
import com.cinemax.cinamaxbackend.repository.TicketRepository;
import com.cinemax.cinamaxbackend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.stream.Collectors;


@RequiredArgsConstructor
@Service
public class DashboardService {

    private final TicketRepository ticketRepository;
    private final UserRepository userRepository;
    private final MovieRepository movieRepository;
    private final ShowtimeRepository showtimeRepository;

    public DashboardStatsDTO getDashboardStatistics() {
        LocalDate today = LocalDate.now();
        LocalDateTime startOfDay = today.atStartOfDay();
        LocalDateTime endOfDay = today.atTime(LocalTime.MAX);

        long ticketsSoldToday = ticketRepository.countByBooking_StatusAndBooking_BookingTimeBetween(
                Booking.BookingStatus.PAID, startOfDay, endOfDay
        );
        Double revenueToday = ticketRepository.sumRevenueByStatusAndCreatedAtBetween(
                Booking.BookingStatus.PAID, startOfDay, endOfDay
        );
        long newUsersToday = userRepository.countByRoleAndJoinDateBetween(
                Role.USER, today, today
        );
        long nowShowingMovies = movieRepository.countByStatus(MovieStatus.NOW_SHOWING);

        return DashboardStatsDTO.builder()
                .ticketsSoldToday(ticketsSoldToday)
                .revenueToday(revenueToday != null ? revenueToday : 0.0)
                .newUsersToday(newUsersToday)
                .nowShowingMovies(nowShowingMovies)
                .build();
    }

    public List<RecentShowtimeDTO> getRecentShowtimes() {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime next24Hours = now.plusHours(24);
        List<Showtime> recentShowtimes = showtimeRepository.findTop5ByStartTimeBetweenOrderByStartTimeAsc(now, next24Hours);

        return recentShowtimes.stream().map(showtime -> {
            long ticketsSold = ticketRepository.countByShowtimeIdAndBooking_Status(showtime.getId(), Booking.BookingStatus.PAID);

            return RecentShowtimeDTO.builder()
                    .movieTitle(showtime.getMovie().getTitle())
                    .cinemaName(showtime.getRoom().getCinema().getName())
                    .startTime(showtime.getStartTime())
                    .ticketsSold(ticketsSold)
                    .roomCapacity(showtime.getRoom().getCapacity())
                    .build();
        }).collect(Collectors.toList());
    }
}
