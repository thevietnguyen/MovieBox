package com.cinemax.cinamaxbackend.service.impl;

import com.cinemax.cinamaxbackend.dto.Booking.*;
import com.cinemax.cinamaxbackend.dto.Seat.SeatStatusDTO;
import com.cinemax.cinamaxbackend.entity.*;
import com.cinemax.cinamaxbackend.exception.ResourceNotFoundException;
import com.cinemax.cinamaxbackend.exception.SeatUnavailableException;
import com.cinemax.cinamaxbackend.mapper.BookingMapper; // Import mapper mới
import com.cinemax.cinamaxbackend.properties.VNPayProperties;
import com.cinemax.cinamaxbackend.repository.*;
import com.cinemax.cinamaxbackend.service.BookingService;
import com.cinemax.cinamaxbackend.service.SeatHoldService;
import com.cinemax.cinamaxbackend.service.VNPayService;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.time.Duration;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import jakarta.servlet.http.HttpServletRequest;

@Service
@RequiredArgsConstructor
public class BookingServiceImpl implements BookingService {

    private final ShowtimeRepository showtimeRepository;
    private final SeatRepository seatRepository;
    private final TicketRepository ticketRepository;
    private final BookingRepository bookingRepository;
    private final BookingMapper bookingMapper; // Inject mapper
    private final UserRepository userRepository;
    @Value("${app.seat.pending.ttl-ms:600000}") private long pendingTtlMs;
    private final SeatHoldService seatHoldService;
    private final SimpMessagingTemplate ws;
    private final Logger log = org.slf4j.LoggerFactory.getLogger(BookingServiceImpl.class);

    private final VNPayService vnPayService;
    private final VNPayProperties vnPayProperties;

//    @Override
//    @Transactional(readOnly = true)
//    public List<SeatStatusDTO> getSeatStatusForShowtime(Long showtimeId) {
//        System.out.println("--- GETTING SEAT STATUS FOR SHOWTIME: " + showtimeId + " ---");
//        Showtime showtime = showtimeRepository.findById(showtimeId)
//                .orElseThrow(() -> new ResourceNotFoundException("Showtime not found with id: " + showtimeId));
//
//        Room room = showtime.getRoom();
//        List<Seat> allSeatsInRoom = seatRepository.findByRoomId(room.getId());
//
//        // Bước 1: Lấy các ghế đã bán (CONFIRMED) từ DB
//        Set<Long> bookedSeatIds = ticketRepository.findBookedSeatIdsByShowtimeId(showtimeId);
//
//        // BƯỚC 2 (MỚI): LẤY CÁC GHẾ ĐANG BỊ GIỮ (HELD/PENDING) TỪ REDIS
//        Set<Long> heldSeatIds = seatHoldService.getHeldSeatIds(showtimeId);
//        System.out.println("Held seats from Redis: " + heldSeatIds);
//        // Bước 3: Tổng hợp kết quả
//        return allSeatsInRoom.stream()
//                .map(seat -> {
//                    // Ghế được coi là "không khả dụng" nếu nó đã được bán HOẶC đang bị người khác giữ
//                    boolean isUnavailable = bookedSeatIds.contains(seat.getId()) || heldSeatIds.contains(seat.getId());
//
//                    return new SeatStatusDTO(
//                            seat.getId(),
//                            seat.getRowLabel(),
//                            seat.getSeatNumber(),
//                            isUnavailable // Trả về trạng thái tổng hợp chính xác
//                    );
//                })
//                .collect(Collectors.toList());
//    }

    @Override
    public Booking findBookingById(Long bookingId) {
        return bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + bookingId));
    }

    @Override
    @Transactional
    public BookingResponseDTO createBooking(BookingRequestDTO request, User user) {
        if (!StringUtils.hasText(request.holdToken()) ||
                !seatHoldService.allHeldByToken(request.showtimeId(), request.seatIds(), request.holdToken())) {
            throw new SeatUnavailableException("Your seat hold has expired or seats are held by someone else.");
        }

        Showtime showtime = showtimeRepository.findById(request.showtimeId())
                .orElseThrow(() -> new ResourceNotFoundException("Showtime not found"));
        List<Seat> requestedSeats = seatRepository.findAllById(request.seatIds());
        if (ticketRepository.existsByShowtimeIdAndSeatIdIn(showtime.getId(), request.seatIds())) {
            seatHoldService.releaseSeats(showtime.getId(), request.seatIds(), request.holdToken());
            ws.convertAndSend("/topic/showtimes/" + showtime.getId(),
                    java.util.Map.of("type","SEAT_RELEASED","seatIds", request.seatIds()));
            throw new SeatUnavailableException("Rất tiếc, một trong các ghế bạn chọn đã có người khác thanh toán xong. Vui lòng chọn lại.");
        }

        Booking booking = Booking.builder()
                .user(user)
                .showtime(showtime)
                .status(Booking.BookingStatus.UNPAID)
                .totalPrice(showtime.getPrice().multiply(new BigDecimal(request.seatIds().size())))
                .transactionId(UUID.randomUUID().toString())
                .holdToken(request.holdToken())
                .build();
        booking.setReservedSeatIds(request.seatIds());
        Booking savedBooking = bookingRepository.save(booking);

        seatHoldService.renew(showtime.getId(), request.seatIds(), request.holdToken(),
                java.time.Duration.ofMillis(pendingTtlMs));
        ws.convertAndSend("/topic/showtimes/" + showtime.getId(),
                java.util.Map.of("type","SEAT_PENDING","seatIds", request.seatIds()));

        return bookingMapper.toDto(savedBooking);
    }


    @Override
    @Transactional
    public Booking confirmVnpayBooking(String transactionId) {
        log.info("Attempting to confirm booking with transactionId: {}", transactionId);
        Booking booking = bookingRepository.findByTransactionId(transactionId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with transactionId: " + transactionId));
        log.info("Found booking ID: {}. Current status: {}", booking.getId(), booking.getStatus());
        if (booking.getStatus() != Booking.BookingStatus.UNPAID) {
            log.warn("Booking ID {} already processed. Current status: {}. Ignoring confirmation.", booking.getId(), booking.getStatus());
            return booking;
        }

        Long showtimeId = booking.getShowtime().getId();
        List<Long> seatIds = booking.getReservedSeatIds();
        log.info("Checking seat availability for booking ID {}. Seats: {}", booking.getId(), seatIds);
        // Double-check: vẫn chưa có ai chốt các ghế này
        if (ticketRepository.existsByShowtimeIdAndSeatIdIn(showtimeId, seatIds)) {
            throw new SeatUnavailableException("Some seats were just booked by others.");
        }
        log.info("Seats are available. Proceeding to create tickets for booking ID {}.", booking.getId());
        // Tạo tickets
        List<Seat> seats = seatRepository.findAllById(seatIds);
        List<Ticket> newTickets = seats.stream().map(seat -> Ticket.builder()
                .booking(booking)
                .showtime(booking.getShowtime())
                .seat(seat)
                .price(booking.getShowtime().getPrice())
                .build()).collect(Collectors.toList());

        booking.getTickets().clear();
        booking.getTickets().addAll(newTickets);
        booking.setStatus(Booking.BookingStatus.PAID);
        Booking savedBooking = bookingRepository.save(booking);
//        bookingRepository.save(booking);
        log.info("Booking ID {} successfully confirmed. Releasing hold and broadcasting WebSocket.", booking.getId());
        // Nhả hold Redis & phát realtime
        seatHoldService.releaseSeats(showtimeId, seatIds, booking.getHoldToken());
        ws.convertAndSend("/topic/showtimes/" + showtimeId,
                java.util.Map.of("type","SEAT_CONFIRMED","seatIds", seatIds));

        return savedBooking;
    }

    @Override
    @Transactional
    public void confirmZaloPayBooking(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + bookingId));

        if (booking.getStatus() != Booking.BookingStatus.UNPAID) return;

        Long showtimeId = booking.getShowtime().getId();
        List<Long> seatIds = booking.getReservedSeatIds();

        if (ticketRepository.existsByShowtimeIdAndSeatIdIn(showtimeId, seatIds)) {
            throw new SeatUnavailableException("Some seats were just booked by others.");
        }

        List<Seat> seats = seatRepository.findAllById(seatIds);
        List<Ticket> tickets = seats.stream().map(seat -> Ticket.builder()
                .booking(booking)
                .showtime(booking.getShowtime())
                .seat(seat)
                .price(booking.getShowtime().getPrice())
                .build()).collect(Collectors.toList());

        booking.getTickets().clear();
        booking.getTickets().addAll(tickets);
        booking.setStatus(Booking.BookingStatus.PAID);
        bookingRepository.save(booking);

        seatHoldService.releaseSeats(showtimeId, seatIds, booking.getHoldToken());
        ws.convertAndSend("/topic/showtimes/" + showtimeId,
                java.util.Map.of("type","SEAT_CONFIRMED","seatIds", seatIds));
    }

    @Override
    @Transactional(readOnly = true)
    public Page<AdminBookingResponseDTO> listBookings(Pageable pageable, String query) {
        Page<Booking> bookingPage;
        if (!StringUtils.hasText(query)) {
            bookingPage = bookingRepository.findAll(pageable);
        } else {
            bookingPage = bookingRepository.searchByEmailOrMovieTitle(query, pageable);
        }
        return bookingPage.map(bookingMapper::toAdminDto);
    }

//    @Override
//    public BookingResponseDTO confirmPayAtCounter(Long bookingId) {
//        // 1. Tìm đơn hàng trong database
//        Booking booking = bookingRepository.findById(bookingId)
//                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn hàng với mã: " + bookingId));
//
//        // 2. Kiểm tra xem đơn hàng có ở trạng thái "Chưa thanh toán" hay không
//        if (booking.getStatus() != Booking.BookingStatus.UNPAID) {
//            // Nếu đã thanh toán hoặc đã hủy, không cho phép xác nhận lại
//            throw new IllegalStateException("Chỉ có thể xác nhận các đơn hàng chưa thanh toán. Trạng thái hiện tại: " + booking.getStatus());
//        }
//
//        // 3. Cập nhật trạng thái thành "Đã thanh toán"
//        booking.setStatus(Booking.BookingStatus.PAID);
//        Booking savedBooking = bookingRepository.save(booking);
//
//        // 4. Trả về DTO của đơn hàng đã được cập nhật
//        return bookingMapper.toDto(savedBooking);
//    }

    @Override
    @Transactional(readOnly = true)
    public List<BookingHistoryDTO> getBookingHistoryByUserEmail(String userEmail) {
        List<Booking> bookings = bookingRepository.findByUserEmailOrderByBookingTimeDesc(userEmail);
        return bookings.stream()
                .map(bookingMapper::toHistoryDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public BookingResponseDTO createBookingAtCounter(CounterBookingRequestDTO request, User staff) {
        // Bước 1: Giữ ghế tạm thời với một token duy nhất
        String holdToken = "counter_" + UUID.randomUUID().toString();
        boolean held = seatHoldService.holdSeats(request.showtimeId(), request.seatIds(), holdToken, Duration.ofSeconds(60));

        if (!held) {
            throw new SeatUnavailableException("One or more selected seats are currently held by another user.");
        }

        try {
            // Lấy thông tin
            Showtime showtime = showtimeRepository.findById(request.showtimeId()).orElseThrow(/*...*/);
            List<Seat> requestedSeats = seatRepository.findAllById(request.seatIds());

            // Tạo Booking
            Booking booking = Booking.builder()
                    .user(staff)
                    .showtime(showtime)
                    .status(Booking.BookingStatus.PAID)
                    .totalPrice(showtime.getPrice().multiply(new BigDecimal(request.seatIds().size())))
                    .transactionId("COUNTER_" + System.currentTimeMillis())
                    .holdToken(holdToken) // Lưu lại token
                    .build();

            // Tạo Tickets
            List<Ticket> tickets = requestedSeats.stream().map(seat -> Ticket.builder()
                    .booking(booking)
                    .showtime(showtime)
                    .seat(seat)
                    .price(showtime.getPrice())
                    .build()
            ).collect(Collectors.toList());

            booking.setTickets(tickets);
            Booking savedBooking = bookingRepository.save(booking);

            // Bước 3: Nhả hold và phát tín hiệu ghế đã bán
            seatHoldService.releaseSeats(request.showtimeId(), request.seatIds(), holdToken);
            ws.convertAndSend("/topic/showtimes/" + request.showtimeId(),
                    java.util.Map.of("type","SEAT_CONFIRMED","seatIds", request.seatIds()));

            return bookingMapper.toDto(savedBooking);

        } catch (Exception e) {
            // Rollback: Nếu có lỗi xảy ra, nhả ghế đã giữ
            seatHoldService.releaseSeats(request.showtimeId(), request.seatIds(), holdToken);
            throw e; // Ném lại exception để transaction rollback
        }
    }
}