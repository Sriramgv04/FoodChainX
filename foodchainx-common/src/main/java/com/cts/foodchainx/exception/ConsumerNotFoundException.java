package com.cts.foodchainx.exception;

import org.springframework.http.HttpStatus;

/**
 * Exception thrown when a consumer record cannot be found in the system.
 * Automatically handled as a 404 NOT_FOUND by the GlobalExceptionHandler.
 */
public class ConsumerNotFoundException extends BaseFoodChainException {

    public ConsumerNotFoundException(String message) {
        // Pass the message and the 404 status up to the Base class
        super(message, HttpStatus.NOT_FOUND);
    }
}