package com.cinemax.cinamaxbackend.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "bookings")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Booking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, foreignKey = @ForeignKey(name = "fk_booking_user"))
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "showtime_id", nullable = false, foreignKey = @ForeignKey(name = "fk_booking_showtime"))
    private Showtime showtime;

    @CreationTimestamp
    @Column(name = "booking_time", updatable = false)
    private LocalDateTime bookingTime;

    @Column(name = "total_price", precision = 10, scale = 2)
    private BigDecimal totalPrice;
    @Column(length = 50, unique = true)
    private String transactionId;

    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private BookingStatus status;
    @OneToMany(mappedBy = "booking", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Ticket> tickets = new ArrayList<>();
    private String holdToken;  // để release sau khi confirm/cancel

    @ElementCollection
    @CollectionTable(name = "booking_reserved_seat", joinColumns = @JoinColumn(name = "booking_id"))
    @Column(name = "seat_id")
    private List<Long> reservedSeatIds = new ArrayList<>();


    public enum BookingStatus {
        UNPAID,
        PAID,
        CANCELLED,
        COMPLETED
    }
}