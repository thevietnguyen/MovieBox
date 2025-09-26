package com.cinemax.cinamaxbackend.repository;

import com.cinemax.cinamaxbackend.entity.Showtime;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface ShowtimeRepository extends JpaRepository<Showtime, Long>, JpaSpecificationExecutor<Showtime> {

    @Query("SELECT s FROM Showtime s " +
            "WHERE s.room.id = :roomId " +
            "AND s.status = com.cinemax.cinamaxbackend.entity.Showtime.Status.SCHEDULED " +
            "AND s.endTime > :start " +
            "AND s.startTime < :end")
    List<Showtime> findOverlaps(@Param("roomId") Long roomId,
                                @Param("start") LocalDateTime start,
                                @Param("end") LocalDateTime end);

    @Query("SELECT s FROM Showtime s JOIN s.movie m JOIN s.room r JOIN r.cinema c " +
            "WHERE LOWER(m.title) LIKE LOWER(CONCAT('%', :query, '%')) " +
            "OR LOWER(c.name) LIKE LOWER(CONCAT('%', :query, '%'))")
    Page<Showtime> searchByMovieTitleOrCinemaName(@Param("query") String query, Pageable pageable);

    List<Showtime> findByRoom_Cinema_IdAndStartTimeBetween(Long cinemaId, LocalDateTime startOfDay, LocalDateTime endOfDay);

    @Query("SELECT s FROM Showtime s " +
            "JOIN FETCH s.room r " +
            "JOIN FETCH r.cinema c " +
            "WHERE s.movie.id = :movieId " +
            "AND s.status = com.cinemax.cinamaxbackend.entity.Showtime.Status.SCHEDULED " +
            "AND s.startTime > :now " +
            "ORDER BY c.name, s.startTime")
    List<Showtime> findAvailableShowtimesForMovie(@Param("movieId") Long movieId, @Param("now") LocalDateTime now);
    Page<Showtime> findByStartTimeGreaterThanEqualOrderByStartTimeAsc(LocalDateTime now, Pageable pageable);

    Page<Showtime> findAllByOrderByStartTimeDesc(Pageable pageable);
    List<Showtime> findTop5ByStartTimeBetweenOrderByStartTimeAsc(LocalDateTime start, LocalDateTime end);
}
