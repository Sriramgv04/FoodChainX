package com.foodchainx.farm.client;

import java.util.UUID;

import org.springframework.stereotype.Component;

import lombok.extern.slf4j.Slf4j;

@Component
@Slf4j
public class TraceabilityClientFallback implements TraceabilityClient {

    @Override
    public void updateTraceStatus(UUID batchId, String status, UUID farmId, UUID distributorId, UUID retailerId, UUID consumerId) {
        log.error("Traceability Service is DOWN. Trace update SKIPPED for Batch: {}, Status: {}", batchId, status);
    }
}
