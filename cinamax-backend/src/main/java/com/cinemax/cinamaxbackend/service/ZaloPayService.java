package com.cinemax.cinamaxbackend.service;

import com.cinemax.cinamaxbackend.entity.Booking;

import java.util.Map;

public interface ZaloPayService {
    Map<String, Object> createZaloPayOrder(Booking booking) throws Exception;
    boolean verifyCallback(String data, String requestMac) throws Exception;
}
