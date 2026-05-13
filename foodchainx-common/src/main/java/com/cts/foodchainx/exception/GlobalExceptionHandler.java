package com.cts.foodchainx.exception;

import java.time.LocalDateTime;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import com.cts.foodchainx.dto.error.ErrorResponse;

import lombok.extern.slf4j.Slf4j;

@RestControllerAdvice
@Slf4j
public class GlobalExceptionHandler {

    /**
     * Unified builder for ErrorResponse DTO
     */
    private ResponseEntity<ErrorResponse> build(HttpStatus status, String message, Throwable ex, boolean serverError) {
        String cid = UUID.randomUUID().toString();
        
        if (serverError) {
            log.error("[{}] {} - Critical Error", cid, message, ex);
        } else {
            log.warn("[{}] {} - Client Error: {}", cid, message, ex.getMessage());
        }

        ErrorResponse errorBody = ErrorResponse.builder()
                .timestamp(LocalDateTime.now())
                .status(status.value())
                .error(status.getReasonPhrase())
                .message(message)
                .correlationId(cid)
                .build();

        return new ResponseEntity<>(errorBody, status);
    }

    /** * 1. HANDLE ALL CUSTOM EXCEPTIONS
     */
    @ExceptionHandler(BaseFoodChainException.class)
    public ResponseEntity<ErrorResponse> handleBaseException(BaseFoodChainException ex) {
        return build(ex.getStatus(), ex.getMessage(), ex, ex.getStatus().is5xxServerError());
    }

    /** * 2. HANDLE DTO VALIDATION FAILURES (@Valid)
     */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponse> handleValidation(MethodArgumentNotValidException ex) {
        String details = ex.getBindingResult().getFieldErrors().stream()
                .map(fe -> fe.getField() + ": " + fe.getDefaultMessage())
                .collect(Collectors.joining("; "));
        return build(HttpStatus.UNPROCESSABLE_ENTITY, details, ex, false);
    }

    /** * 3. HANDLE DB INTEGRITY
     */
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ErrorResponse> handleDataIntegrity(DataIntegrityViolationException ex) {
        return build(HttpStatus.CONFLICT, "Database conflict: record already exists.", ex, false);
    }

    /** * 4. HANDLE SECURITY/ACCESS DENIED
     * This now returns the custom 403 response for manual approval attempts.
     */
    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ErrorResponse> handleAccessDenied(AccessDeniedException ex) {
        return build(HttpStatus.FORBIDDEN, ex.getMessage(), ex, false);
    }

    /** * 5. GLOBAL SAFETY NET
     */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleGeneric(Exception ex) {
        return build(HttpStatus.INTERNAL_SERVER_ERROR, "Unexpected system error occurred.", ex, true);
    }
}