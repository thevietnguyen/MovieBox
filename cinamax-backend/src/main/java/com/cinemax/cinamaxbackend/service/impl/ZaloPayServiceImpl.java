package com.cinemax.cinamaxbackend.service.impl;

import com.cinemax.cinamaxbackend.entity.Booking;
import com.cinemax.cinamaxbackend.properties.ZaloPayProperties;
import com.cinemax.cinamaxbackend.service.ZaloPayService;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.apache.commons.codec.binary.Hex;
import org.apache.http.NameValuePair;
import org.apache.http.client.entity.UrlEncodedFormEntity;
import org.apache.http.client.methods.CloseableHttpResponse;
import org.apache.http.client.methods.HttpPost;
import org.apache.http.impl.client.CloseableHttpClient;
import org.apache.http.impl.client.HttpClients;
import org.apache.http.message.BasicNameValuePair;
import org.json.JSONObject;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import vn.zalopay.crypto.HMACUtil;

import javax.crypto.*;
import javax.crypto.spec.SecretKeySpec;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.text.SimpleDateFormat;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
@RequiredArgsConstructor
public class ZaloPayServiceImpl implements ZaloPayService {

    private final ZaloPayProperties zaloPayProperties;
    private final ObjectMapper objectMapper = new ObjectMapper();

    private String getCurrentTimeString(String format) {
        Calendar cal = new GregorianCalendar(TimeZone.getTimeZone("GMT+7"));
        SimpleDateFormat fmt = new SimpleDateFormat(format);
        fmt.setCalendar(cal);
        return fmt.format(cal.getTimeInMillis());
    }

    @Override
    public Map<String, Object> createZaloPayOrder(Booking booking) throws Exception {
        String redirectUrl = "http://localhost:63342/movieUIDemo/pages/booking-result.html";
        final Map<String, Object> embedData = new HashMap<>() {{
            put("booking_id", booking.getId());
            put("redirecturl", redirectUrl);
        }};

        final Map<String, Object> order = new HashMap<>() {{
            put("app_id", zaloPayProperties.getAppId());
            put("app_trans_id", getCurrentTimeString("yyMMdd") + "_" + booking.getId());
            put("app_user", booking.getUser().getFullName());
            put("app_time", System.currentTimeMillis());
            put("amount", booking.getTotalPrice().longValue());
            put("description", "Thanh toan ve xem phim #" + booking.getId());
            put("embed_data", objectMapper.writeValueAsString(embedData));
            put("item", "[]");
            put("callback_url", zaloPayProperties.getCallbackUrl());
        }};

        String data = order.get("app_id") + "|" + order.get("app_trans_id") + "|" + order.get("app_user") + "|" + order.get("amount")
                + "|" + order.get("app_time") + "|" + order.get("embed_data") + "|" + order.get("item");
        order.put("mac", hmacSHA256(zaloPayProperties.getKey1(), data));
        CloseableHttpClient client = HttpClients.createDefault();
        HttpPost post = new HttpPost(zaloPayProperties.getEndpoint());

        List<NameValuePair> params = new ArrayList<>();
        for (Map.Entry<String, Object> e : order.entrySet()) {
            params.add(new BasicNameValuePair(e.getKey(), e.getValue().toString()));
        }
        post.setEntity(new UrlEncodedFormEntity(params));

        CloseableHttpResponse res = client.execute(post);
        BufferedReader rd = new BufferedReader(new InputStreamReader(res.getEntity().getContent()));
        StringBuilder resultJsonStr = new StringBuilder();
        String line;
        while ((line = rd.readLine()) != null) {
            resultJsonStr.append(line);
        }

        JSONObject result = new JSONObject(resultJsonStr.toString());
        Map<String, Object> finalResult = result.toMap();
        Object returnCode = finalResult.get("return_code");

        if (returnCode == null || ((Number) returnCode).intValue() != 1) {
            // Log lại lỗi chi tiết từ ZaloPay để gỡ lỗi
            String returnMessage = (String) finalResult.getOrDefault("return_message", "Unknown error");
            String subReturnMessage = (String) finalResult.getOrDefault("sub_return_message", "");
            System.err.println("ZaloPay creation failed: " + returnMessage + " - " + subReturnMessage);
            throw new RuntimeException("Failed to create ZaloPay order. Reason: " + returnMessage + " | " + subReturnMessage);
        }
        finalResult.put("id", booking.getId());

        return finalResult;
    }
    @Override
    public boolean verifyCallback(String data, String requestMac) {
        try {
            String calculatedMac = this.hmacSHA256(zaloPayProperties.getKey2(), data);
            return calculatedMac.equals(requestMac);
        } catch (Exception e) {
            return false;
        }
    }

    private String hmacSHA256(String key, String data) throws Exception {
        Mac sha256_HMAC = Mac.getInstance("HmacSHA256");
        SecretKeySpec secret_key = new SecretKeySpec(key.getBytes("UTF-8"), "HmacSHA256");
        sha256_HMAC.init(secret_key);
        byte[] hash = sha256_HMAC.doFinal(data.getBytes("UTF-8"));
        StringBuilder result = new StringBuilder();
        for (byte b : hash) {
            result.append(String.format("%02x", b));
        }
        return result.toString();
    }

    private static class HmacUtil {
        public static String hmacSHA256(String key, String data) throws Exception {
            Mac sha256_HMAC = Mac.getInstance("HmacSHA256");
            SecretKeySpec secret_key = new SecretKeySpec(key.getBytes("UTF-8"), "HmacSHA256");
            sha256_HMAC.init(secret_key);
            return Hex.encodeHexString(sha256_HMAC.doFinal(data.getBytes("UTF-8")));
        }
    }
}