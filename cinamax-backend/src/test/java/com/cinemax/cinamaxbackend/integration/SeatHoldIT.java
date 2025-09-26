package com.cinemax.cinamaxbackend.integration;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;
import org.junit.jupiter.api.parallel.Execution;
import org.junit.jupiter.api.parallel.ExecutionMode;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.testcontainers.containers.GenericContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import java.time.Duration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Integration tests cho luồng giữ ghế tạm (soft-hold) dùng Testcontainers (Redis).
 *
 * Endpoints kiểm thử:
 *  POST   /api/showtimes/{id}/holds          -> hold nhiều ghế (atomic)
 *  PATCH  /api/showtimes/{id}/holds/renew    -> gia hạn TTL
 *  DELETE /api/showtimes/{id}/holds          -> nhả ghế
 *
 * Ghi chú:
 *  - Đã tắt Spring Security filter trong test (@AutoConfigureMockMvc(addFilters=false)).
 *  - TTL được set rất ngắn qua @DynamicPropertySource để test nhanh.
 */
@Testcontainers
@SpringBootTest
@AutoConfigureMockMvc(addFilters = false) // tắt filter bảo mật để gọi API dễ hơn khi test
@ActiveProfiles("test")
@Execution(ExecutionMode.SAME_THREAD)     // tránh chạy song song vì dùng chung seatIds
class SeatHoldIT {

    private static final long SHOWTIME_ID = 1L;
    private static final String SEATS_JSON = "[101,102]"; // API hold không cần lookup DB

    @Container
    static GenericContainer<?> redis = new GenericContainer<>("redis:7-alpine")
            .withExposedPorts(6379);

    @DynamicPropertySource
    static void properties(DynamicPropertyRegistry registry) {
        // Trỏ Spring vào Redis container
        registry.add("spring.redis.host", () -> redis.getHost());
        registry.add("spring.redis.port", () -> redis.getMappedPort(6379));

        // TTL rất ngắn để test nhanh (đúng với key YAML dạng ttl-ms của bạn)
        registry.add("app.seat.hold.ttl-ms", () -> "2000");     // 2s cho HOLD
        registry.add("app.seat.pending.ttl-ms", () -> "5000");  // 5s cho PENDING

        // Nếu bạn đã chuyển sang key kiểu Duration (hold-ttl: 2s), dùng:
        // registry.add("app.seat.hold-ttl", () -> "2s");
        // registry.add("app.seat.pending-ttl", () -> "5s");
    }

    @Autowired
    MockMvc mvc;

    private final ObjectMapper mapper = new ObjectMapper();

    /** Gọi hold và trả về holdToken */
    private String holdSeats(String seatsJson, String tokenOrEmpty) throws Exception {
        String body = "{\n  \"seatIds\": " + seatsJson + ",\n  \"holdToken\": \"" + tokenOrEmpty + "\"\n}";
        String resp = mvc.perform(post("/api/showtimes/{id}/holds", SHOWTIME_ID)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andReturn().getResponse().getContentAsString();

        JsonNode node = mapper.readTree(resp);
        String token = node.path("holdToken").asText();
        assertThat(token).isNotBlank();
        return token;
    }

    @Test
    @Timeout(30)
    void hold_then_conflict_then_release_then_hold_again_success() throws Exception {
        // 1) Hold seats
        String token = holdSeats(SEATS_JSON, "");

        // 2) Người khác giữ cùng ghế -> conflict
        mvc.perform(post("/api/showtimes/{id}/holds", SHOWTIME_ID)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"seatIds\":" + SEATS_JSON + ",\"holdToken\":\"\"}"))
                .andExpect(status().isConflict());

        // 3) Nhả ghế bằng token gốc
        mvc.perform(delete("/api/showtimes/{id}/holds", SHOWTIME_ID)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"seatIds\":" + SEATS_JSON + ",\"holdToken\":\"" + token + "\"}"))
                .andExpect(status().isNoContent());

        // 4) Giờ giữ lại phải thành công
        holdSeats(SEATS_JSON, "");
    }

    @Test
    @Timeout(40)
    void hold_expires_then_new_hold_succeeds() throws Exception {
        // 1) Hold với TTL ngắn (2s)
        holdSeats(SEATS_JSON, "");

        // 2) Gọi hold trùng ngay -> phải conflict
        mvc.perform(post("/api/showtimes/{id}/holds", SHOWTIME_ID)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"seatIds\":" + SEATS_JSON + ",\"holdToken\":\"\"}"))
                .andExpect(status().isConflict());

        // 3) Đợi quá TTL
        Thread.sleep(Duration.ofSeconds(3).toMillis());

        // 4) Giờ hold mới phải OK
        holdSeats(SEATS_JSON, "");
    }

    @Test
    @Timeout(50)
    void renew_extends_ttl_conflict_still_applies_then_expires() throws Exception {
        // 1) Hold
        String token = holdSeats(SEATS_JSON, "");

        // 2) Chờ ~1s, renew (TTL 2s -> renew giữ ghế sống)
        Thread.sleep(1000);
        mvc.perform(patch("/api/showtimes/{id}/holds/renew", SHOWTIME_ID)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"seatIds\":" + SEATS_JSON + ",\"holdToken\":\"" + token + "\"}"))
                .andExpect(status().isOk());

        // 3) Ngay sau renew, hold của người khác vẫn conflict
        mvc.perform(post("/api/showtimes/{id}/holds", SHOWTIME_ID)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"seatIds\":" + SEATS_JSON + ",\"holdToken\":\"\"}"))
                .andExpect(status().isConflict());

        // 4) Đợi quá TTL đã gia hạn
        Thread.sleep(Duration.ofSeconds(3).toMillis());

        // 5) Giờ ghế phải rảnh -> hold mới OK
        holdSeats(SEATS_JSON, "");
    }
}
