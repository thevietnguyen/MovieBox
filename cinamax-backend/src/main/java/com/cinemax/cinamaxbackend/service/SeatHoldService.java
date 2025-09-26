package com.cinemax.cinamaxbackend.service;

import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.script.DefaultRedisScript;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SeatHoldService {

    private final StringRedisTemplate redis;

    private static final String KEY = "hold:%d:%d"; // showtimeId, seatId

    private String key(Long showtimeId, Long seatId) {
        return "hold:" + showtimeId + ":" + seatId;
    }

    // Lua: nếu bất kỳ ghế đã bị giữ -> FAIL; ngược lại set NX PX cho tất cả -> OK
    private final DefaultRedisScript<Long> holdScript = new DefaultRedisScript<>(
            """
            local ttl = tonumber(ARGV[1])
            local val = ARGV[2]
            for i=1,#KEYS do
              if redis.call('EXISTS', KEYS[i]) == 1 then return 0 end
            end
            for i=1,#KEYS do
              redis.call('SET', KEYS[i], val, 'PX', ttl, 'NX')
            end
            return 1
            """, Long.class);

    public boolean holdSeats(Long showtimeId, List<Long> seatIds, String holdToken, Duration ttl) {
        List<String> keys = seatIds.stream()
                .map(id -> KEY.formatted(showtimeId, id))
                .toList();
        Long ok = redis.execute(holdScript, keys, String.valueOf(ttl.toMillis()), holdToken);
        return ok != null && ok == 1L;
    }

    public void releaseSeats(Long showtimeId, List<Long> seatIds, String holdToken) {
        for (Long seatId : seatIds) {
            String k = KEY.formatted(showtimeId, seatId);
            String owner = redis.opsForValue().get(k);
            if (Objects.equals(owner, holdToken)) redis.delete(k);
        }
    }

    public void renew(Long showtimeId, List<Long> seatIds, String holdToken, Duration ttl) {
        for (Long seatId : seatIds) {
            String k = KEY.formatted(showtimeId, seatId);
            String owner = redis.opsForValue().get(k);
            if (Objects.equals(owner, holdToken)) {
                redis.expire(k, ttl);
            }
        }
    }

    public boolean allHeldByToken(Long showtimeId, List<Long> seatIds, String holdToken) {
        for (Long seatId : seatIds) {
            String k = KEY.formatted(showtimeId, seatId);
            String owner = redis.opsForValue().get(k);
            if (!Objects.equals(owner, holdToken)) return false;
        }
        return true;
    }

    public Set<Long> getHeldSeatIds(Long showtimeId) {
        // Sử dụng SCAN để tránh block Redis server nếu có nhiều ghế
        Set<String> keys = redis.keys("hold:" + showtimeId + ":*");
        if (keys == null || keys.isEmpty()) {
            return Collections.emptySet();
        }
        return keys.stream()
                .map(key -> Long.parseLong(key.substring(key.lastIndexOf(':') + 1)))
                .collect(Collectors.toSet());
    }

    public void forceRelease(Long showtimeId, Collection<Long> seatIds) {
        if (seatIds == null || seatIds.isEmpty()) return;
        var keys = seatIds.stream().map(seatId -> key(showtimeId, seatId)).toList();
        redis.delete(keys); // xóa ngay các key hold còn sót
    }
}

