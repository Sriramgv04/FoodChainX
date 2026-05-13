package com.cts.foodchainx.exception;

import org.springframework.http.HttpStatus;

/**
 * Exception thrown when JWT validation fails (expired, malformed, or invalid signature).
 * Automatically handled as a 401 UNAUTHORIZED by the GlobalExceptionHandler.
 */
public class JwtTokenException extends BaseFoodChainException {

    public JwtTokenException(String message) {
        // Pass the message and the 401 status up to the Base class
        super(message, HttpStatus.UNAUTHORIZED);
    }
}