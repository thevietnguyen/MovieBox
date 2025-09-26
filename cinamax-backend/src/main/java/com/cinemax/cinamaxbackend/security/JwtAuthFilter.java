package com.cinemax.cinamaxbackend.security;

import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.NonNull;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.logging.Logger;

@Component
@RequiredArgsConstructor
public class JwtAuthFilter extends OncePerRequestFilter {

    private final JwtUtil jwtUtil;
    public Logger log = Logger.getLogger(JwtAuthFilter.class.getName());

    private final List<String> publicPaths = Arrays.asList(
            "/api/auth",
            "/api/admin/auth",
            "/api/public/payment",
            "/uploads"
    );

    @Override
    protected void doFilterInternal(
            @NonNull HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull FilterChain filterChain) throws ServletException, IOException {

        final String authHeader = request.getHeader("Authorization");

        // === BƯỚC 1: KIỂM TRA HEADER VÀ TOKEN ===
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            // Nếu là endpoint public, cứ cho đi tiếp. Nếu là endpoint private, Spring Security sẽ chặn sau.
            filterChain.doFilter(request, response);
            return;
        }

        final String jwt = authHeader.substring(7);

        // === BƯỚC 2: GIẢI MÃ VÀ XÁC THỰC TOKEN ===
        try {
            if (jwtUtil.validateJwtToken(jwt)) {
                String username = jwtUtil.getUsernameFromToken(jwt);
                String role = jwtUtil.getRoleFromToken(jwt);

                // Chỉ thực hiện nếu username hợp lệ và chưa có ai được xác thực trong context
                if (username != null && SecurityContextHolder.getContext().getAuthentication() == null) {
                    // Tạo danh sách quyền hạn từ role trong token
                    List<GrantedAuthority> authorities = Collections.singletonList(
                            new SimpleGrantedAuthority("ROLE_" + role)
                    );

                    // Tạo đối tượng Authentication
                    UsernamePasswordAuthenticationToken authenticationToken = new UsernamePasswordAuthenticationToken(
                            username, // Principal bây giờ là username (String)
                            null,
                            authorities
                    );

                    authenticationToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));

                    // Lưu vào SecurityContext để Spring Security sử dụng
                    SecurityContextHolder.getContext().setAuthentication(authenticationToken);
                }
            }
        } catch (JwtException e) {
            // === BƯỚC 3: XỬ LÝ KHI TOKEN KHÔNG HỢP LỆ ===
            // Nếu token sai định dạng, hết hạn, hoặc chữ ký không đúng, trả về lỗi 401 Unauthorized
            log.warning("JWT Token processing error: " + e.getMessage());
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.setContentType("application/json");
            response.getWriter().write("{\"error\": \"Invalid or expired token.\"}");
            return; // Dừng chuỗi filter tại đây
        }

        // Đi tiếp tới filter tiếp theo
        filterChain.doFilter(request, response);
    }
}

