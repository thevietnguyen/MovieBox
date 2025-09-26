package com.cinemax.cinamaxbackend.service;

import com.cinemax.cinamaxbackend.entity.Booking;
import jakarta.servlet.http.HttpServletRequest;
import java.util.Map;

public interface VNPayService {
    String createPaymentUrl(Booking booking, HttpServletRequest request, String returnUrl);
    // Thêm hàm xử lý callback
    boolean handleVnpayCallback(Map<String, String> fields);
    int orderReturn(Map<String, String> fields);
}
