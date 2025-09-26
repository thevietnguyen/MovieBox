package com.cinemax.cinamaxbackend.service;

import com.cinemax.cinamaxbackend.dto.User.AuthResponse;
import com.cinemax.cinamaxbackend.dto.User.LoginRequest;
import com.cinemax.cinamaxbackend.dto.User.RegisterRequest;
import com.cinemax.cinamaxbackend.entity.User;
import com.cinemax.cinamaxbackend.enums.Role;
import com.cinemax.cinamaxbackend.mapper.UserMapper;
import com.cinemax.cinamaxbackend.repository.UserRepository;
import com.cinemax.cinamaxbackend.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDate;

public interface AuthService {
    AuthResponse register(RegisterRequest request);
    AuthResponse login(LoginRequest request);
    AuthResponse adminLogin(LoginRequest request);
}

