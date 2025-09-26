package com.cinemax.cinamaxbackend.dto.User;

import jakarta.validation.constraints.*;

import lombok.Data;


@Data
public class UpdateUserRoleDTO {
    @Pattern(regexp = "^(?i)(USER|ADMIN|STAFF)$", message = "Vai trò không hợp lệ. Chỉ chấp nhận USER hoặc ADMIN hoặc STAFF.")
    private String role;
}