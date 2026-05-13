package com.cts.foodchainx.logistics.client;

import com.cts.foodchainx.dto.batch.BatchDetailResponseDto;
import com.cts.foodchainx.dto.batch.BatchRequestDto;
import com.cts.foodchainx.dto.batch.BatchResponseDto;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

import java.util.Map;
import java.util.UUID;

/**
 * Feign client for communicating with the Production Microservice.
 * <p>
 * This client handles all inter-service calls to the "production-service" 
 * for retrieving detailed batch information and creating new production records.
 * It utilizes {@link ProductionServiceFallback} for fault tolerance and circuit breaking.
 * </p>
 */
@FeignClient(name = "farm-production-service", fallback = ProductionServiceFallback.class)
public interface ProductionServiceClient {

    /**
     * Retrieves comprehensive details for a specific production batch.
     * <p>
     * This endpoint is primarily used by the Logistics service to verify 
     * quality status and quantity before initiating shipments or updating 
     * warehouse stock.
     * </p>
     *
     * @param batchId The unique {@link UUID} of the batch to retrieve.
     * @return A {@link BatchDetailResponseDto} containing quantity, crop type, 
     * and quality assessment results.
     */
    @GetMapping("/api/farm/production/{batchId}/details")
    BatchDetailResponseDto getBatchDetails(@PathVariable("batchId") UUID batchId);

    /**
     * Retrieves all quality-PASSED batches available for shipment.
     */
    @GetMapping("/api/farm/production/available")
    java.util.List<BatchDetailResponseDto> getAvailableBatches();

    /**
     * Submits a request to create a new production batch.
     * <p>
     * Used to register new harvest data within the system. The request undergoes
     * validation in the Production service before a response is issued.
     * </p>
     *
     * @param requestDto A {@link BatchRequestDto} containing harvest date,
     * farm association, and initial quantity.
     * @return A {@link BatchResponseDto} containing the newly generated
     * batch ID and initial status.
     */
    @PostMapping("/api/farm/production/add")
    BatchResponseDto createBatch(@RequestBody BatchRequestDto requestDto);

    // ✅ NEW: resolve alias → batchId
    @GetMapping("/api/farm/production/internal/alias/{alias}/id")
    UUID getBatchIdByAlias(@PathVariable("alias") String alias);

    // ✅ NEW: directly fetch details using alias
    @GetMapping("/api/farm/production/internal/batch/{batchId}/alias")
    Map<String, String> getAliasByBatchId(@PathVariable("batchId") UUID batchId);
}