package com.cts.foodchainx.exception;

import org.springframework.http.HttpStatus;

/**
 * Exception thrown when login credentials (email or password) are incorrect.
 * Automatically handled as a 401 UNAUTHORIZED by the GlobalExceptionHandler.
 */
public class InvalidCredentialsException extends BaseFoodChainException {

    public InvalidCredentialsException(String message) {
        // Pass the message and the 401 status up to the Base class
        super(message, HttpStatus.UNAUTHORIZED);
    }
}