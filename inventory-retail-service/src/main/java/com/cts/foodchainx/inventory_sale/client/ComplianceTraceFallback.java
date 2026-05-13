package com.cts.foodchainx.inventory_sale.client;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.UUID;

/**
 * Fallback implementation for ComplianceTraceClient.
 * Triggered when the compliance-trace-service is temporarily unavailable.
 * Logs a warning so the failed trace update can be identified and reconciled later.
 * The sale transaction itself is NOT rolled back — stock deduction already committed.
 */
@Component
@Slf4j
public class ComplianceTraceFallback implements ComplianceTraceClient {

    @Override
    public void updateTraceStatus(UUID batchId, String status, UUID distributorId, UUID retailerId, UUID consumerId) {
        // Log the failure so it can be audited or manually reconciled later
        log.warn("Fallback: Compliance Trace Service is unavailable. " +
                "Failed to update trace status to '{}' for Batch ID: {}", status, batchId);

        // Note: Consider implementing a persistence-based retry mechanism here
        // to handle eventual consistency when the service recovers.
    }
}
