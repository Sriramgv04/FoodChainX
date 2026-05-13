package com.cts.foodchainx.exception;

import java.util.UUID;

import org.springframework.http.HttpStatus;

/**
 * Exception thrown when a compliance record or history cannot be located.
 * Automatically handled as a 404 NOT_FOUND by the GlobalExceptionHandler.
 */
public class ComplianceRecordNotFoundException extends BaseFoodChainException {

    public ComplianceRecordNotFoundException(String message) {
        // Pass the message and the 404 status up to the Base class
        super(message, HttpStatus.NOT_FOUND);
    }

    public ComplianceRecordNotFoundException(UUID entityId) {
        // Formatted constructor for consistency across the team
        super("No compliance history found for Entity ID: " + entityId, HttpStatus.NOT_FOUND);
    }
}