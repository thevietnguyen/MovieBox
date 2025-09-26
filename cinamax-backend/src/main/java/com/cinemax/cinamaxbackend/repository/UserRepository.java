package com.cinemax.cinamaxbackend.repository;

import com.cinemax.cinamaxbackend.entity.User;
import com.cinemax.cinamaxbackend.enums.Role;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
    Page<User>findAll (Pageable pageable);
    Page<User> findByFullNameContainingIgnoreCaseOrEmailContainingIgnoreCase(String fullName, String email, Pageable pageable);

    long countByRoleAndJoinDateBetween(Role role, LocalDate startDate, LocalDate endDate);
}
