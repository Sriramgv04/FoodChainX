package com.cts.foodchainx.exception;

import org.springframework.http.HttpStatus;

/**
 * Exception thrown when a specific sale or transaction record cannot be found.
 * Automatically handled as a 404 NOT_FOUND by the GlobalExceptionHandler.
 */
public class SaleNotFoundException extends BaseFoodChainException {

    public SaleNotFoundException(String message) {
        // Pass the message and the 404 status up to the Base class
        super(message, HttpStatus.NOT_FOUND);
    }
}