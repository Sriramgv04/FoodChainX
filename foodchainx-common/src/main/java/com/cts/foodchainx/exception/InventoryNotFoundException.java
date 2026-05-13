package com.cts.foodchainx.exception;

import org.springframework.http.HttpStatus;

/**
 * Exception thrown when an inventory record or stock item cannot be located.
 * Automatically handled as a 404 NOT_FOUND by the GlobalExceptionHandler.
 */
public class InventoryNotFoundException extends BaseFoodChainException {

    public InventoryNotFoundException(String message) {
        // Pass the message and the 404 status up to the Base class
        super(message, HttpStatus.NOT_FOUND);
    }
}