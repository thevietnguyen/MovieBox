package com.cinemax.cinamaxbackend.controller;

import com.cinemax.cinamaxbackend.entity.Booking;
import com.cinemax.cinamaxbackend.service.BookingService;
import com.cinemax.cinamaxbackend.service.VNPayService;
import com.cinemax.cinamaxbackend.service.ZaloPayService;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import com.fasterxml.jackson.core.type.TypeReference;
import lombok.extern.slf4j.Slf4j;
import org.slf4j.Logger;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.view.RedirectView;
import org.springframework.http.MediaType;

import java.net.URI;
import java.util.Map;

@RestController
@RequestMapping("/api/public/payment")
@RequiredArgsConstructor
public class PaymentCallbackController {

    private final VNPayService vnPayService;
    private final BookingService bookingService;

    private final ZaloPayService zaloPayService;
    private final ObjectMapper objectMapper;

    private final Logger log = org.slf4j.LoggerFactory.getLogger(PaymentCallbackController.class);


    @PostMapping("/zalopay-callback")
    public ResponseEntity<Map<String, Object>> handleZaloPayCallback(@RequestBody Map<String, Object> callbackData) {
        log.info("ZaloPay Callback received: {}", callbackData);

        try {
            String dataStr = (String) callbackData.get("data");
            String mac = (String) callbackData.get("mac");

            // 1. Xác thực chữ ký
            if (!zaloPayService.verifyCallback(dataStr, mac)) {
                log.warn("ZaloPay callback MAC verification failed!");
                // Trả về cho ZaloPay biết chữ ký không hợp lệ
                return ResponseEntity.ok(Map.of("return_code", -1, "return_message", "mac not valid"));
            }

            // 2. Chữ ký hợp lệ, parse dữ liệu
            Map<String, Object> dataJson = objectMapper.readValue(dataStr, new TypeReference<>() {});
            log.info("Callback data parsed: {}", dataJson);

            // 3. Parse embed_data để lấy booking_id
            Map<String, Object> embedData = objectMapper.readValue((String) dataJson.get("embed_data"), new TypeReference<>() {});
            Long bookingId = ((Number) embedData.get("booking_id")).longValue();

            // 4. Cập nhật trạng thái đơn hàng thành PAID
            bookingService.confirmZaloPayBooking(bookingId);

            log.info("Booking ID {} confirmed successfully via ZaloPay callback.", bookingId);
            // Trả về cho ZaloPay biết đã xử lý thành công
            return ResponseEntity.ok(Map.of("return_code", 1, "return_message", "success"));

        } catch (Exception e) {
            log.error("Error processing ZaloPay callback", e);
            // Trả về cho ZaloPay biết đã có lỗi xảy ra
            return ResponseEntity.ok(Map.of("return_code", 0, "return_message", "error"));
        }
    }

    @PostMapping("/zalopay-confirm")
    public ResponseEntity<?> confirmZaloPayPaymentFromClient(@RequestBody Map<String, String> allParams) {
        log.info("ZaloPay confirmation received from client: {}", allParams);

        try {
            // ZaloPay trả về kết quả trong một chuỗi JSON có tên là 'data'
            // Chúng ta không cần xác thực chữ ký ở đây vì đây là luồng redirect của người dùng
            // Việc xác thực quan trọng nhất đã nằm ở callback IPN server-to-server

            String dataStr = allParams.get("data"); // Giả sử client sẽ gửi lên như vậy
            if (dataStr == null) {
                // Nếu ZaloPay trả về các tham số trực tiếp trên URL
                String status = allParams.get("status");
                if ("1".equals(status)) { // "1" là trạng thái thành công của ZaloPay
                    String embedDataStr = allParams.get("embeddata");
                    if (embedDataStr != null) {
                        Map<String, Object> embedData = objectMapper.readValue(embedDataStr, new TypeReference<>() {});
                        Long bookingId = ((Number) embedData.get("booking_id")).longValue();
                        bookingService.confirmZaloPayBooking(bookingId);
                        log.info("Booking ID {} confirmed successfully from client.", bookingId);
                        return ResponseEntity.ok(Map.of("status", "success", "message", "Booking confirmed."));
                    }
                }
            }

            // Trường hợp tổng quát hơn, client có thể không gửi đúng định dạng
            // Trong luồng Client-Side, chúng ta có thể tin tưởng vào trạng thái trả về
            if ("1".equals(allParams.get("status"))) {
                String apptransid = allParams.get("apptransid"); // yyMMdd_bookingId
                Long bookingId = Long.parseLong(apptransid.substring(apptransid.indexOf('_') + 1));
                bookingService.confirmZaloPayBooking(bookingId);
                log.info("Booking ID {} confirmed successfully from client.", bookingId);
                return ResponseEntity.ok(Map.of("status", "success", "message", "Booking confirmed."));
            } else {
                log.warn("ZaloPay client confirmation failed with status: {}", allParams.get("status"));
                return ResponseEntity.badRequest().body(Map.of("status", "error", "message", "Transaction failed at ZaloPay."));
            }

        } catch (Exception e) {
            log.error("Error confirming booking from client for ZaloPay", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("status", "error", "message", "Internal server error during confirmation."));
        }
    }



//    @GetMapping("/vnpay-callback")
//    public ResponseEntity<Map<String, String>> handleVnpayCallback(@RequestParam Map<String, String> allParams) {
//        log.info("VNPay IPN callback received: {}", allParams);
//
//        // Kiểm tra chữ ký
//        if (!vnPayService.handleVnpayCallback(allParams)) {
//            log.warn("VNPay callback signature verification failed!");
//            return ResponseEntity.ok(Map.of("RspCode", "97", "Message", "Invalid Checksum"));
//        }
//
//        // Lấy mã giao dịch và trạng thái từ VNPay
//        String vnp_TxnRef = allParams.get("vnp_TxnRef");
//        String vnp_ResponseCode = allParams.get("vnp_ResponseCode");
//
//        if ("00".equals(vnp_ResponseCode)) {
//            // Giao dịch thành công
//            try {
//                bookingService.confirmVnpayBooking(vnp_TxnRef);
//                log.info("Booking with TxnRef {} confirmed successfully.", vnp_TxnRef);
//                return ResponseEntity.ok(Map.of("RspCode", "00", "Message", "Confirm Success"));
//            } catch (Exception e) {
//                log.error("Error confirming booking for TxnRef {}", vnp_TxnRef, e);
//                return ResponseEntity.ok(Map.of("RspCode", "99", "Message", "Unknown error"));
//            }
//        } else {
//            // Giao dịch thất bại
//            log.warn("VNPay transaction failed for TxnRef {}. ResponseCode: {}", vnp_TxnRef, vnp_ResponseCode);
//            return ResponseEntity.ok(Map.of("RspCode", "01", "Message", "Transaction failed"));
//        }
//    }
//
//    @PostMapping("/vnpay-confirm")
//    public ResponseEntity<?> confirmVnpayPaymentFromClient(@RequestBody Map<String, String> allParams) {
//        log.info("VNPay confirmation received from client: {}", allParams);
//
//        // Tái sử dụng logic xác thực chữ ký
//        int result = vnPayService.orderReturn(allParams);
//
//        if (result == 0) { // 0: Giao dịch thành công, chữ ký hợp lệ
//            String vnp_TxnRef = allParams.get("vnp_TxnRef");
//            try {
//                bookingService.confirmVnpayBooking(vnp_TxnRef);
//                log.info("Booking with TxnRef {} confirmed successfully from client.", vnp_TxnRef);
//                return ResponseEntity.ok(Map.of("status", "success", "message", "Booking confirmed."));
//            } catch (Exception e) {
//                log.error("Error confirming booking from client for TxnRef {}", vnp_TxnRef, e);
//                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
//                        .body(Map.of("status", "error", "message", "Internal server error."));
//            }
//        } else {
//            log.warn("VNPay client confirmation failed. Result code: {}", result);
//            return ResponseEntity.badRequest()
//                    .body(Map.of("status", "error", "message", "Invalid payment data."));
//        }
//    }

//    @GetMapping("/vnpay-return")
//    public RedirectView handleVnpayReturn(@RequestParam Map<String, String> allParams) {
//        String clientResultPageUrl = "http://localhost:63342/movieUIDemo/pages/booking-result.html";
//        log.info("VNPay return URL received: {}", allParams);
//
//        int result = vnPayService.orderReturn(allParams);
//        String vnp_TxnRef = allParams.get("vnp_TxnRef");
//
//        if (result == 0) { // 0: Thành công, chữ ký hợp lệ
//            try {
//                bookingService.confirmVnpayBooking(vnp_TxnRef);
//                // Chuyển hướng về frontend với trạng thái thành công
//                return new RedirectView(clientResultPageUrl + "?status=success&txnRef=" + vnp_TxnRef);
//            } catch (Exception e) {
//                log.error("Error confirming booking from return URL for TxnRef {}", vnp_TxnRef, e);
//                // Chuyển hướng về frontend với trạng thái lỗi hệ thống
//                return new RedirectView(clientResultPageUrl + "?status=error&code=99");
//            }
//        } else {
//            log.warn("VNPay transaction failed or signature invalid from return URL. Result code: {}", result);
//            // Chuyển hướng về frontend với trạng thái thất bại
//            return new RedirectView(clientResultPageUrl + "?status=failed&code=" + result);
//        }
//    }

    @GetMapping(value = "/vnpay-return", produces = MediaType.TEXT_HTML_VALUE)
    public String handleVnpayReturn(@RequestParam Map<String, String> allParams) {
        log.info("VNPay return URL received (for polling): {}", allParams);

        int result = vnPayService.orderReturn(allParams);
        String vnp_TxnRef = allParams.get("vnp_TxnRef");
        String message;

        if (result == 0) { // Thành công, chữ ký hợp lệ
            try {
                bookingService.confirmVnpayBooking(vnp_TxnRef);
                log.info("Booking with TxnRef {} confirmed successfully from return URL.", vnp_TxnRef);
                message = "Thanh toán thành công! Bạn có thể đóng cửa sổ này.";
            } catch (Exception e) {
                log.error("Error confirming booking from return URL for TxnRef {}", vnp_TxnRef, e);
                message = "Giao dịch thành công nhưng có lỗi khi cập nhật hệ thống. Vui lòng liên hệ hỗ trợ.";
            }
        } else {
            log.warn("VNPay transaction failed or signature invalid from return URL. Result code: {}", result);
            message = "Thanh toán thất bại hoặc chữ ký không hợp lệ.";
        }

        // Trả về một trang HTML đơn giản để thông báo cho người dùng và họ có thể tự đóng tab
        return String.format("""
            <!DOCTYPE html>
            <html lang="vi">
            <head>
                <meta charset="UTF-8">
                <title>Kết quả thanh toán</title>
                <style>
                    body { font-family: sans-serif; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; background-color: #f4f4f4; }
                    .container { text-align: center; padding: 20px; border-radius: 8px; background-color: white; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
                </style>
            </head>
            <body>
                <div class="container">
                    <h1>%s</h1>
                    <p>Cảm ơn bạn. Trang gốc đang được cập nhật.</p>
                </div>
            </body>
            </html>
        """, message);
    }

//    @GetMapping(value = "/vnpay-signal", produces = MediaType.TEXT_HTML_VALUE)
//    public String handleVnpaySignal(@RequestParam Map<String, String> allParams) {
//        log.info("VNPay signal URL received: {}", allParams);
//
//        int result = vnPayService.orderReturn(allParams);
//        String vnp_TxnRef = allParams.get("vnp_TxnRef");
//        String status = "failed";
//        String bookingId = "0";
//
//        if (result == 0) { // Thành công
//            try {
//                // Lấy bookingId từ transactionId (Giả sử txnRef có dạng "UUID_bookingId")
//                Booking booking = bookingService.confirmVnpayBooking(vnp_TxnRef);
//                status = "success";
//                bookingId = booking.getId().toString();
//            } catch (Exception e) {
//                log.error("Error confirming booking from signal URL for TxnRef {}", vnp_TxnRef, e);
//                status = "error";
//            }
//        }
//
//        // Trả về một trang HTML có chứa script để giao tiếp với tab gốc
//        return String.format("""
//            <!DOCTYPE html>
//            <html>
//            <head><title>Processing Payment</title></head>
//            <body>
//                <script>
//                    localStorage.setItem('paymentResult', JSON.stringify({ status: '%s', bookingId: '%s' }));
//                    window.close();
//                </script>
//                <p>Đang xử lý... Vui lòng không đóng cửa sổ này.</p>
//            </body>
//            </html>
//        """, status, bookingId);
//    }

    @GetMapping("/test-redirect")
    public RedirectView testRedirect() {
        String clientResultPageUrl = "http://localhost:63342/movieUIDemo/pages/booking-result.html";
        log.info("Executing test redirect to: {}", clientResultPageUrl);

        // Sử dụng chính xác URL đã được inject từ file properties
        // và thêm một tham số test để phân biệt
        return new RedirectView(clientResultPageUrl + "?status=test_successful");
    }

    @PostMapping("/zalopay-simulate-success/{bookingId}")
    public ResponseEntity<?> simulateZaloPaySuccess(@PathVariable Long bookingId) {
        log.warn("--- AUTO-TRIGGERING ZALOPAY SUCCESS SIMULATION FOR BOOKING ID: {} ---", bookingId);
        try {
            bookingService.confirmZaloPayBooking(bookingId);
            return ResponseEntity.ok(Map.of("status", "success", "message", "Booking status for ID " + bookingId + " updated to PAID."));
        } catch (Exception e) {
            log.error("Error during ZaloPay simulation for booking ID {}", bookingId, e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("status", "error", "message", e.getMessage()));
        }
    }
}