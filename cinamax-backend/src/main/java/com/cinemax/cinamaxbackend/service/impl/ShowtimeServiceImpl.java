package com.cinemax.cinamaxbackend.service.impl;

import com.cinemax.cinamaxbackend.dto.Movie.MovieWithShowtimesDTO;
import com.cinemax.cinamaxbackend.dto.Showtime.*;
import com.cinemax.cinamaxbackend.entity.Cinema;
import com.cinemax.cinamaxbackend.entity.Movie;
import com.cinemax.cinamaxbackend.entity.Room;
import com.cinemax.cinamaxbackend.entity.Showtime;
import com.cinemax.cinamaxbackend.mapper.ShowtimeMapper;
import com.cinemax.cinamaxbackend.repository.MovieRepository;
import com.cinemax.cinamaxbackend.repository.RoomRepository;
import com.cinemax.cinamaxbackend.repository.ShowtimeRepository;
import com.cinemax.cinamaxbackend.service.ShowtimeService;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional
public class ShowtimeServiceImpl implements ShowtimeService {

    private final ShowtimeRepository repo;
    private final RoomRepository roomRepo;
    private final MovieRepository movieRepo;
    private final ShowtimeMapper mapper;

    public ShowtimeServiceImpl(ShowtimeRepository repo, RoomRepository roomRepo, MovieRepository movieRepo, ShowtimeMapper mapper) {
        this.repo = repo;
        this.roomRepo = roomRepo;
        this.movieRepo = movieRepo;
        this.mapper = mapper;
    }

    @Override
    public ShowtimeResponseDTO create(CreateShowtimeDTO dto) {
        Room room = roomRepo.findById(dto.roomId()).orElseThrow();
        Movie movie = movieRepo.findById(dto.movieId()).orElseThrow();

        LocalDateTime start = dto.startTime();
        LocalDateTime end = dto.endTime();

        if (!repo.findOverlaps(room.getId(), start, end).isEmpty()) {
            throw new IllegalArgumentException("Showtime overlaps in room");
        }

        Showtime s = new Showtime();
        s.setRoom(room);
        s.setMovie(movie);
        s.setStartTime(start);
        s.setEndTime(end);
        s.setPrice(dto.price());
        s.setStatus(Showtime.Status.SCHEDULED);
        return mapper.toDto(repo.save(s));
    }

    @Override
    public ShowtimeResponseDTO update(Long id, UpdateShowtimeDTO dto) {
        Showtime s = repo.findById(id).orElseThrow();

        LocalDateTime start = dto.startTime();
        LocalDateTime end = dto.endTime();
        if (!repo.findOverlaps(s.getRoom().getId(), start, end).stream()
                .filter(other -> !other.getId().equals(id))
                .toList().isEmpty()) {
            throw new IllegalArgumentException("Showtime overlaps in room");
        }

        s.setStartTime(start);
        s.setEndTime(end);
        if (dto.price() != null) s.setPrice(dto.price());
        if (dto.status() != null) s.setStatus(dto.status());
        return mapper.toDto(repo.save(s));
    }

    @Override
    public void delete(Long id) {
        repo.deleteById(id);
    }

    @Override
    @Transactional(readOnly = true)
    public ShowtimeResponseDTO get(Long id) {
        return mapper.toDto(repo.findById(id).orElseThrow());
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ShowtimeResponseDTO> listForAdmin(Pageable pageable, String query, String viewMode) {
        Page<Showtime> showtimePage;

        if (StringUtils.hasText(query)) {
            // Nếu người dùng đang tìm kiếm, sử dụng phương thức searchByMovieTitleOrCinemaName đã có của bạn
            showtimePage = repo.searchByMovieTitleOrCinemaName(query, pageable);
        } else {
            // Nếu không tìm kiếm, áp dụng bộ lọc viewMode
            if ("ALL".equalsIgnoreCase(viewMode)) {
                // Chế độ xem "Tất cả", sắp xếp theo thời gian mới nhất lên đầu
                showtimePage = repo.findAllByOrderByStartTimeDesc(pageable);
            } else {
                // Mặc định là chế độ "Sắp tới" (UPCOMING), sắp xếp theo thời gian sớm nhất lên trước
                showtimePage = repo.findByStartTimeGreaterThanEqualOrderByStartTimeAsc(LocalDateTime.now(), pageable);
            }
        }

        return showtimePage.map(mapper::toDto);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ShowtimeResponseDTO> listForPublic(Pageable pageable, Long movieId, Long cinemaId, LocalDate date) {
        LocalDateTime now = LocalDateTime.now();
        Specification<Showtime> spec = (root, q, cb) -> {
            List<Predicate> ps = new ArrayList<>();

            // 1) Chỉ hiển thị suất còn SCHEDULED
            ps.add(cb.equal(root.get("status"), Showtime.Status.SCHEDULED));

            // 2) Chỉ các suất chưa diễn ra (>= now)
            ps.add(cb.greaterThanOrEqualTo(root.get("startTime"), now));

            // 3) Lọc theo ngày (nếu cung cấp)
            if (date != null) {
                ps.add(cb.between(root.get("startTime"), date.atStartOfDay(), date.atTime(23, 59, 59)));
            }

            // 4) Lọc theo movie/cinema (nếu cung cấp)
            if (movieId != null) {
                ps.add(cb.equal(root.get("movie").get("id"), movieId));
            }
            if (cinemaId != null) {
                ps.add(cb.equal(root.get("room").get("cinema").get("id"), cinemaId));
            }

            return cb.and(ps.toArray(new Predicate[0]));
        };

        return repo.findAll(spec, pageable).map(mapper::toDto);
    }
    @Override
    public List<MovieWithShowtimesDTO> findShowtimesByCinemaAndDate(Long cinemaId, LocalDate date) {
        LocalDateTime startOfDay = date.atStartOfDay();
        LocalDateTime endOfDay = date.atTime(23, 59, 59);

        // Tìm tất cả suất chiếu trong ngày tại rạp
        List<Showtime> showtimes = repo.findByRoom_Cinema_IdAndStartTimeBetween(cinemaId, startOfDay, endOfDay);

        // Nhóm các suất chiếu theo từng phim
        Map<Movie, List<Showtime>> showtimesByMovie = showtimes.stream()
                .collect(Collectors.groupingBy(Showtime::getMovie));

        // Chuyển đổi sang DTO
        return showtimesByMovie.entrySet().stream().map(entry -> {
            Movie movie = entry.getKey();
            List<Showtime> movieShowtimes = entry.getValue();

            MovieWithShowtimesDTO movieDto = new MovieWithShowtimesDTO();
            movieDto.setId(movie.getId());
            movieDto.setTitle(movie.getTitle());
            movieDto.setPosterUrl(movie.getPosterUrl());

            List<PublicShowtimeDTO> showtimeDtos = movieShowtimes.stream().map(st -> {
                PublicShowtimeDTO stDto = new PublicShowtimeDTO();
                stDto.setId(st.getId());
                stDto.setStartTime(st.getStartTime());
                stDto.setScreenType(st.getRoom().getScreenType().name().replace("_", ""));
                return stDto;
            }).collect(Collectors.toList());

            movieDto.setShowtimes(showtimeDtos);
            return movieDto;
        }).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<CinemaShowtimeDTO> getGroupedShowtimesForMovie(Long movieId) {
        // 1. Lấy tất cả suất chiếu hợp lệ từ repository
        List<Showtime> availableShowtimes = repo.findAvailableShowtimesForMovie(movieId, LocalDateTime.now());

        // 2. Nhóm các suất chiếu theo Rạp (Cinema)
        Map<Cinema, List<Showtime>> showtimesByCinema = availableShowtimes.stream()
                .collect(Collectors.groupingBy(showtime -> showtime.getRoom().getCinema()));

        // 3. Chuyển đổi Map vừa tạo thành List<CinemaShowtimeDTO>
        return showtimesByCinema.entrySet().stream()
                .sorted(Map.Entry.comparingByKey(Comparator.comparing(Cinema::getName))) // Sắp xếp rạp theo tên
                .map(entry -> {
                    Cinema cinema = entry.getKey();
                    List<Showtime> showtimesInCinema = entry.getValue();

                    // 4. Nhóm các suất chiếu trong cùng rạp theo Ngày
                    Map<String, List<ShowtimeInfoDTO>> showtimesByDate = showtimesInCinema.stream()
                            .collect(Collectors.groupingBy(
                                    // Key: là chuỗi ngày "YYYY-MM-DD"
                                    showtime -> showtime.getStartTime().toLocalDate().format(DateTimeFormatter.ISO_LOCAL_DATE),
                                    // Sắp xếp map theo ngày tăng dần
                                    LinkedHashMap::new,
                                    // Value: là danh sách ShowtimeInfoDTO
                                    Collectors.mapping(
                                            showtime -> new ShowtimeInfoDTO(showtime.getId(), showtime.getStartTime()),
                                            Collectors.toList()
                                    )
                            ));

                    // 5. Tạo DTO cuối cùng cho rạp này
                    CinemaShowtimeDTO cinemaDto = new CinemaShowtimeDTO();
                    cinemaDto.setCinemaId(cinema.getId());
                    cinemaDto.setCinemaName(cinema.getName());
                    cinemaDto.setCinemaAddress(cinema.getAddress());
                    cinemaDto.setShowtimesByDate(showtimesByDate);
                    return cinemaDto;

                }).collect(Collectors.toList());
    }
}
