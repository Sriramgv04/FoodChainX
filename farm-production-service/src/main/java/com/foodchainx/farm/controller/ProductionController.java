package com.foodchainx.farm.controller;

import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.cts.foodchainx.dto.batch.BatchDetailResponseDto;
import com.cts.foodchainx.dto.batch.BatchRequestDto;
import com.cts.foodchainx.dto.batch.BatchResponseDto;
import com.foodchainx.farm.service.ProductionService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@RestController
/**
 * UPDATED: Changed from /api/v1/production to /api/farm/production
 * This ensures the Gateway (which looks for /api/farm/**) can route to it.
 */
@RequestMapping("/api/farm/production") 
@RequiredArgsConstructor
@Slf4j
public class ProductionController {

    private final ProductionService batchService;

    /**
     * POST http://localhost:8090/api/farm/production/add
     */
    @PostMapping("/add")
    @PreAuthorize("hasRole('FARMER')")
    public ResponseEntity<BatchResponseDto> createBatch(@Valid @RequestBody BatchRequestDto dto, Authentication authentication) {
        log.info("Creating microservice production batch for Farm ID: {}", dto.getFarmId());
        String email = authentication.getName();
        return new ResponseEntity<>(batchService.createBatch(dto, email), HttpStatus.CREATED);
    }

    /**
     * GET http://localhost:8090/api/farm/production/{id}
     */
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('FARMER') or hasRole('REGULATOR')")
    public ResponseEntity<BatchResponseDto> getBatchById(@PathVariable @NotNull UUID id) {
        return ResponseEntity.ok(batchService.getBatchById(id));
    }

    /**
     * GET http://localhost:8090/api/farm/production/farm/{farmId}
     */
    @GetMapping("/farm/{farmId}")
    @PreAuthorize("hasRole('FARMER') or hasRole('REGULATOR')")
    public ResponseEntity<List<BatchResponseDto>> getBatchesByFarm(@PathVariable @NotNull UUID farmId) {
        return ResponseEntity.ok(batchService.getBatchesByFarm(farmId));
    }

    /**
     * GET http://localhost:8090/api/farm/production/pending
     * Returns all batches awaiting quality inspection — used by the Regulator Dashboard.
     */
    @GetMapping("/pending")
    @PreAuthorize("hasRole('REGULATOR')")
    public ResponseEntity<List<BatchResponseDto>> getPendingBatches() {
        return ResponseEntity.ok(batchService.getPendingBatches());
    }

    /**
     * DELETE http://localhost:8090/api/farm/production/{id}
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('FARMER')")
    public ResponseEntity<String> deleteBatch(@PathVariable @NotNull UUID id) {
        log.warn("Microservice request to DELETE Batch ID: {}", id);
        return ResponseEntity.ok(batchService.deleteBatch(id));
    }

    /**
     * GET http://localhost:8090/api/farm/production/{batchId}/details
     */
    @GetMapping("/{batchId}/details")
    @PreAuthorize("hasRole('FARMER') or hasRole('REGULATOR') or hasRole('DISTRIBUTOR') or hasRole('RETAILER')")
    public ResponseEntity<BatchDetailResponseDto> getBatchFullDetails(@PathVariable @NotNull UUID batchId) {
        log.info("Fetching full batch details for UUID: {}", batchId);
        return ResponseEntity.ok(batchService.getBatchDetail(batchId));
    }

    /**
     * GET http://localhost:8090/api/farm/production/available
     * Returns all quality-PASSED batches available for shipment.
     * Consumed by the Logistics service via Feign.
     */
    @GetMapping("/available")
    @PreAuthorize("hasRole('FARMER') or hasRole('DISTRIBUTOR') or hasRole('REGULATOR')")
    public ResponseEntity<List<BatchDetailResponseDto>> getAvailableBatches() {
        log.info("Listing quality-PASSED batches available for shipment.");
        return ResponseEntity.ok(batchService.getAvailableBatches());
    }

    /**
     * INTERNAL ENDPOINT: Called by Regulatory Service to resolve Batch IDs to Crop Types.
     * Path: GET http://localhost:8090/api/farm/internal/batch/{batchId}/crop-type
     */
    @GetMapping("/internal/batch/{batchId}/crop-type")
    public ResponseEntity<String> getCropTypeByBatchId(@PathVariable @NotNull UUID batchId) {
        try {
            BatchResponseDto batch = batchService.getBatchById(batchId);
            log.info("Resolved crop type for batch {}: {}", batchId, batch.getCropType());
            return ResponseEntity.ok(batch.getCropType());
        } catch (Exception e) {
            log.error("Failed to resolve crop type for batch ID: {}", batchId, e);
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/internal/batch/{batchId}/alias")
    public ResponseEntity<Map<String, String>> getAliasByBatchId(@PathVariable UUID batchId) {
        String alias = batchService.getBatchById(batchId).getTrackingAlias();
        log.info("Returning alias for batch {}: {}", batchId, alias);
        return ResponseEntity.ok(Map.of("trackingAlias", alias));
    }

    @GetMapping("/internal/alias/{alias}/id")
    public ResponseEntity<UUID> getBatchIdByAlias(@PathVariable String alias) {
        // Add a method in your batchService to find by alias
        return ResponseEntity.ok(batchService.getBatchIdByTrackingAlias(alias)); 
    }
}