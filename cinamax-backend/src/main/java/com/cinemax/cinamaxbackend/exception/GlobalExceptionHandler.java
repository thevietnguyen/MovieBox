package com.cinemax.cinamaxbackend.exception;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.multipart.MaxUploadSizeExceededException;

import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> handleValidationExceptions(MethodArgumentNotValidException ex) {
        Map<String, String> errors = new HashMap<>();
        ex.getBindingResult().getAllErrors().forEach((error) -> {
            String fieldName = ((FieldError) error).getField();
            String errorMessage = error.getDefaultMessage();
            errors.put(fieldName, errorMessage);
        });
        return new ResponseEntity<>(errors, HttpStatus.BAD_REQUEST);
    }

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<Map<String, String>> handleMaxSizeException(MaxUploadSizeExceededException exc) {
        Map<String, String> response = Map.of(
                "message", "File quá lớn! Vui lòng chọn file có dung lượng nhỏ hơn 10MB."
        );

        // Trả về mã lỗi 413 Payload Too Large
        return new ResponseEntity<>(response, HttpStatus.PAYLOAD_TOO_LARGE);
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<Map<String, String>> handleDataIntegrityViolation(DataIntegrityViolationException ex) {

        // Phân tích thông báo lỗi để đưa ra gợi ý thân thiện hơn
        String message = "Thao tác thất bại do ràng buộc dữ liệu. Vui lòng kiểm tra các bản ghi liên quan.";

        if (ex.getCause() != null && ex.getCause().getMessage() != null) {
            String causeMessage = ex.getCause().getMessage().toLowerCase();
            if (causeMessage.contains("fk_booking_showtime")) {
                message = "Không thể xóa suất chiếu này vì đã có vé được bán. Hãy cân nhắc đổi trạng thái của suất chiếu thành 'Đã Hủy'.";
            }
        }

        // Tạo một đối tượng JSON để trả về cho frontend
        Map<String, String> errorResponse = Map.of("message", message);

        // Trả về mã lỗi 409 Conflict, phù hợp cho lỗi ràng buộc dữ liệu
        return new ResponseEntity<>(errorResponse, HttpStatus.CONFLICT);
    }
}