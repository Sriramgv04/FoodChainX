package com.cts.foodchainx.logistics.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@FeignClient(name = "consumer-portal-service", fallback = ComplianceTraceFallback.class)
public interface ComplianceTraceClient {

    @PutMapping("/api/regulatory/trace/{batchId}/status")
    void updateTraceStatus(@PathVariable("batchId") UUID batchId, @RequestParam("status") String status, @RequestParam(value = "distributorId", required = false) UUID distributorId, // Add this
        @RequestParam(value = "retailerId", required = false) UUID retailerId,       // Add this
        @RequestParam(value = "consumerId", required = false) UUID consumerId);
}