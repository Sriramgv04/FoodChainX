package com.cts.foodchainx.exception;

import java.util.UUID;

import org.springframework.http.HttpStatus;

/**
 * Exception thrown when a specific production batch cannot be located in the traceability system.
 */
public class BatchNotFoundException extends BaseFoodChainException {

    /**
     * Constructs a new BatchNotFoundException with a formatted error message.
     * Passes the NOT_FOUND (404) status to the GlobalExceptionHandler.
     *
     * @param batchId the unique identifier of the batch that was not found.
     */
    public BatchNotFoundException(UUID batchId) {
        super("Trace history for Batch ID " + batchId + " not found.", HttpStatus.NOT_FOUND);
    }
    
    public BatchNotFoundException(String message) {
        super(message, HttpStatus.NOT_FOUND);
    }
}