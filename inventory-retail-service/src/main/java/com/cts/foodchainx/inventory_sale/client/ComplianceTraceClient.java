package com.cts.foodchainx.inventory_sale.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.UUID;

/**
 * Feign client for communicating with the compliance-trace-service.
 * Used by the inventory-retail-service to update the batch trace status
 * to SOLD once a consumer purchase is completed.
 */
@FeignClient(
        name = "consumer-portal-service",
        fallback = ComplianceTraceFallback.class
)
public interface ComplianceTraceClient {

    /**
     * Updates the trace status of a batch in the compliance-trace-service.
     * Called after a successful sale to mark the batch trace as SOLD.
     * Mirrors the same endpoint used by logistics-service for supply chain status updates.
     */
    @PutMapping("/api/regulatory/trace/{batchId}/status")
    void updateTraceStatus(@PathVariable("batchId") UUID batchId, @RequestParam("status") String status, @RequestParam(value = "distributorId", required = false) UUID distributorId, // Add this
        @RequestParam(value = "retailerId", required = false) UUID retailerId,       // Add this
        @RequestParam(value = "consumerId", required = false) UUID consumerId);
}
