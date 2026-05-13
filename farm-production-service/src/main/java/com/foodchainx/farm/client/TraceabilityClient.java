package com.foodchainx.farm.client;

import java.util.UUID;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;

@FeignClient(name = "consumer-portal-service", contextId = "farmTraceClient", fallback = TraceabilityClientFallback.class)
public interface TraceabilityClient {

    @PutMapping("/api/regulatory/trace/{batchId}/status")
    void updateTraceStatus(
        @PathVariable("batchId") UUID batchId, 
        @RequestParam("status") String status,
        @RequestParam(value = "farmId", required = false) UUID farmId,
        @RequestParam(value = "distributorId", required = false) UUID distributorId,
        @RequestParam(value = "retailerId", required = false) UUID retailerId,
        @RequestParam(value = "consumerId", required = false) UUID consumerId
    );
}