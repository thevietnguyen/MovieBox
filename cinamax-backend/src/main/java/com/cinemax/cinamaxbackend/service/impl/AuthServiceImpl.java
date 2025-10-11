package com.cinemax.cinamaxbackend.service.impl;

import com.cinemax.cinamaxbackend.dto.User.AuthResponse;
import com.cinemax.cinamaxbackend.dto.User.LoginRequest;
import com.cinemax.cinamaxbackend.dto.User.RegisterRequest;
import com.cinemax.cinamaxbackend.entity.User;
import com.cinemax.cinamaxbackend.enums.Role;
import com.cinemax.cinamaxbackend.mapper.UserMapper;
import com.cinemax.cinamaxbackend.repository.UserRepository;
import com.cinemax.cinamaxbackend.security.JwtUtil;
import com.cinemax.cinamaxbackend.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDate;


@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final UserMapper userMapper;

    @Override
    public AuthResponse register(RegisterRequest request) {
        if (!request.getPassword().equals(request.getConfirmPassword())) {
            throw new RuntimeException("Mật khẩu xác nhận không khớp");
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email đã tồn tại");
        }

        User user = new User();
        user.setFullName(request.getFullname());;
        user.setEmail(request.getEmail());
        user.setPhoneNumber(request.getPhoneNumber());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(Role.USER);
        user.setJoinDate(LocalDate.now());

        userRepository.save(user);

        String token = jwtUtil.generateToken(user);

        AuthResponse response = new AuthResponse();
        response.setToken(token);
        response.setUser(userMapper.toDTO(user));
        return response;
    }


    @Override
    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Tài khoản không tồn tại"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new BadCredentialsException("Mật khẩu không đúng");
        }

        String token = jwtUtil.generateToken(user);

        AuthResponse response = new AuthResponse();
        response.setToken(token);
        response.setUser(userMapper.toDTO(user));
        return response;
    }


    @Override
    public AuthResponse adminLogin(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Tài khoản không tồn tại"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new BadCredentialsException("Mật khẩu không đúng");
        }

        if (user.getRole() != Role.ADMIN && user.getRole() != Role.STAFF) {
            throw new AccessDeniedException("Tài khoản của bạn không có quyền truy cập trang quản trị.");
        }

        String token = jwtUtil.generateToken(user);

        AuthResponse response = new AuthResponse();
        response.setToken(token);
        response.setUser(userMapper.toDTO(user));
        return response;
    }
}
