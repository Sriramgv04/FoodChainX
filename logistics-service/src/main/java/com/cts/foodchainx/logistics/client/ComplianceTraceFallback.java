package com.cts.foodchainx.logistics.client;

import java.util.UUID;

import org.springframework.stereotype.Component;

import lombok.extern.slf4j.Slf4j;

/**
 * Fallback implementation for the {@link ComplianceTraceClient}.
 * <p>
 * Triggered by the Feign circuit breaker when the consumer-portal / compliance-trace
 * service is unreachable. Logs the lost trace update so the missing compliance event
 * can be reconciled manually, while allowing the calling logistics flow to proceed.
 * </p>
 */
@Component
@Slf4j
public class ComplianceTraceFallback implements ComplianceTraceClient {

    @Override
    public void updateTraceStatus(UUID batchId,
                                  String status,
                                  UUID distributorId,
                                  UUID retailerId,
                                  UUID consumerId) {
        log.error("Fallback: Compliance-Trace service unavailable. Missed trace update -> " +
                        "batchId={}, status={}, distributorId={}, retailerId={}, consumerId={}",
                batchId, status, distributorId, retailerId, consumerId);
    }
}
