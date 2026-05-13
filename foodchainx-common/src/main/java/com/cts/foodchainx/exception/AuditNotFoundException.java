package com.cts.foodchainx.exception;

import java.util.UUID;

import org.springframework.http.HttpStatus;

/**
 * Exception thrown when a specific Audit record cannot be found in the system.
 */
public class AuditNotFoundException extends BaseFoodChainException {

    public AuditNotFoundException(UUID auditId) {
        super("Audit record not found for ID: " + auditId, HttpStatus.NOT_FOUND);
    }

    public AuditNotFoundException(String message) {
        super(message, HttpStatus.NOT_FOUND);
    }
}