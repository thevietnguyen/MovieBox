// src/main/java/com/cinemax/cinamaxbackend/dto/Booking/BookingHistoryDTO.java
package com.cinemax.cinamaxbackend.dto.Booking;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder // Sử dụng @Builder để dễ dàng tạo đối tượng trong service
public class BookingHistoryDTO {
    private Long id;
    private String movieTitle;
    private String posterUrl;
    private String cinemaName;
    private String roomName;
    private String seats; // Ví dụ: "A1, A2, A3"
    private LocalDateTime startTime;
    private BigDecimal totalPrice;
    private LocalDateTime bookingTime;
    private String status; // Ví dụ: "PAID", "CANCELLED"
    private String qrCodeUrl; // URL tới ảnh QR code của vé (có thể thêm sau)
}