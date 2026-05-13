package com.cts.foodchainx.exception;

import java.util.UUID;

import org.springframework.http.HttpStatus;

/**
 * Exception thrown when a specific farm record cannot be found.
 * Automatically handled as a 404 NOT_FOUND by the GlobalExceptionHandler.
 */
public class FarmNotFoundException extends BaseFoodChainException {

    public FarmNotFoundException(UUID farmId) {
        // Pass the formatted message and 404 status to the Base class
        super("Farm with ID " + farmId + " not found.", HttpStatus.NOT_FOUND);
    }
    
    public FarmNotFoundException(String message) {
        super(message, HttpStatus.NOT_FOUND);
    }
}