package com.cts.foodchainx.exception;

import org.springframework.http.HttpStatus;

/**
 * Custom exception thrown when a warehouse operation fails due to capacity constraints.
 * Automatically handled as a 400 BAD_REQUEST by the GlobalExceptionHandler.
 */
public class WarehouseCapacityException extends BaseFoodChainException {
    
    /**
     * Constructs a new WarehouseCapacityException with a specific message.
     * @param message The detailed error message explaining the capacity issue.
     */
    public WarehouseCapacityException(String message) {
        // Pass the message and the 400 status up to the Base class
        super(message, HttpStatus.BAD_REQUEST);
    }
}