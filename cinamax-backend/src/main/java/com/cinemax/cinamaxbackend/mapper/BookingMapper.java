// src/main/java/com/cinemax/cinamaxbackend/mapper/BookingMapper.java
package com.cinemax.cinamaxbackend.mapper;

import com.cinemax.cinamaxbackend.dto.Booking.AdminBookingResponseDTO;
import com.cinemax.cinamaxbackend.dto.Booking.BookingHistoryDTO;
import com.cinemax.cinamaxbackend.dto.Booking.BookingResponseDTO;
import com.cinemax.cinamaxbackend.entity.Booking;
import com.cinemax.cinamaxbackend.entity.Ticket;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.Named;

import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Mapper(componentModel = "spring")
public interface BookingMapper {

    @Mapping(source = "showtime.movie.title", target = "movieTitle")
    @Mapping(source = "showtime.startTime", target = "showtime")
    @Mapping(source = "showtime.room.cinema.name", target = "cinemaName")
    @Mapping(source = "showtime.room.name", target = "roomName")
    @Mapping(source = "booking", target = "seats", qualifiedByName = "mapBookingToSeatStrings")
    @Mapping(source = "status", target = "status")
    BookingResponseDTO toDto(Booking booking);

    @Mapping(source = "user.email", target = "userEmail")
    @Mapping(source = "showtime.movie.title", target = "movieTitle")
    @Mapping(source = "showtime.startTime", target = "startTime")
    @Mapping(source = "booking", target = "seats", qualifiedByName = "mapBookingToSeatStrings")
    @Mapping(source = "status", target = "status")
    AdminBookingResponseDTO toAdminDto(Booking booking);

    // === PHƯƠNG THỨC MAPPING MỚI CHO LỊCH SỬ VÉ ===
    @Mapping(source = "showtime.movie.title", target = "movieTitle")
    @Mapping(source = "showtime.movie.posterUrl", target = "posterUrl")
    @Mapping(source = "showtime.room.cinema.name", target = "cinemaName")
    @Mapping(source = "showtime.room.name", target = "roomName")
    @Mapping(source = "showtime.startTime", target = "startTime")
    @Mapping(source = "booking", target = "seats", qualifiedByName = "mapBookingToSeatStringCommaSeparated")
    @Mapping(source = "status", target = "status")
    @Mapping(target = "qrCodeUrl", ignore = true) // Tạm thời bỏ qua QR code
    BookingHistoryDTO toHistoryDto(Booking booking);

    // Phương thức này được giữ lại cho toDto và toAdminDto
    @Named("ticketsToSeatStrings")
    default List<String> ticketsToSeatStrings(List<Ticket> tickets) {
        if (tickets == null) {
            return null;
        }
        return tickets.stream()
                .map(ticket -> ticket.getSeat().getRowLabel() + ticket.getSeat().getSeatNumber())
                .sorted() // Sắp xếp để đảm bảo thứ tự
                .collect(Collectors.toList());
    }

    // === PHƯƠG THỨC HỖ TRỢ MỚI CHO toHistoryDto ===
    // Chuyển List<Ticket> thành một chuỗi String duy nhất
    @Named("ticketsToSeatStringCommaSeparated")
    default String ticketsToSeatStringCommaSeparated(List<Ticket> tickets) {
        if (tickets == null || tickets.isEmpty()) {
            return "";
        }
        return tickets.stream()
                .map(ticket -> ticket.getSeat().getRowLabel() + ticket.getSeat().getSeatNumber())
                .sorted() // Sắp xếp để đảm bảo thứ tự, ví dụ: "A1, B2, C3"
                .collect(Collectors.joining(", "));
    }

    @Named("mapBookingToSeatStrings")
    default List<String> mapBookingToSeatStrings(Booking booking) {
        if (booking == null) return Collections.emptyList();

        // Ưu tiên 1: Dùng danh sách Ticket nếu có (cho trạng thái PAID)
        if (booking.getTickets() != null && !booking.getTickets().isEmpty()) {
            return booking.getTickets().stream()
                    .map(ticket -> ticket.getSeat().getRowLabel() + ticket.getSeat().getSeatNumber())
                    .sorted()
                    .collect(Collectors.toList());
        }

        // Ưu tiên 2: Dùng reservedSeatIds nếu không có Ticket (cho trạng thái UNPAID)
        // Lưu ý: Cách này sẽ trả về ID ghế, không phải tên ghế.
        // Đây là một sự đánh đổi để giữ cho mapper đơn giản.
        if (booking.getReservedSeatIds() != null && !booking.getReservedSeatIds().isEmpty()) {
            // Chỉ cần chuyển Long thành String, không cần query DB
            return booking.getReservedSeatIds().stream()
                    .map(String::valueOf)
                    .collect(Collectors.toList());
        }

        return Collections.emptyList(); // Trả về danh sách rỗng thay vì null
    }

    // Phương thức này cũng sử dụng logic trên
    @Named("mapBookingToSeatStringCommaSeparated")
    default String mapBookingToSeatStringCommaSeparated(Booking booking) {
        if (booking == null) return "";

        // Ưu tiên 1: Dùng danh sách Ticket nếu có
        if (booking.getTickets() != null && !booking.getTickets().isEmpty()) {
            return booking.getTickets().stream()
                    .map(ticket -> ticket.getSeat().getRowLabel() + ticket.getSeat().getSeatNumber())
                    .sorted()
                    .collect(Collectors.joining(", "));
        }

        // Ưu tiên 2: Dùng reservedSeatIds nếu không có Ticket
        if (booking.getReservedSeatIds() != null && !booking.getReservedSeatIds().isEmpty()) {
            return booking.getReservedSeatIds().stream()
                    .map(String::valueOf)
                    .collect(Collectors.joining(", "));
        }

        return "";
    }
}