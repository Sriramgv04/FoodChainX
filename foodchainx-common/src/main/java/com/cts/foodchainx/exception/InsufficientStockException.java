package com.cts.foodchainx.exception;

import org.springframework.http.HttpStatus;

/**
 * Exception thrown when a requested quantity exceeds the available inventory stock.
 * Automatically handled as a 400 BAD_REQUEST by the GlobalExceptionHandler.
 */
public class InsufficientStockException extends BaseFoodChainException {

    public InsufficientStockException(String message) {
        // Pass the message and the 400 status up to the Base class
        super(message, HttpStatus.BAD_REQUEST);
    }
}