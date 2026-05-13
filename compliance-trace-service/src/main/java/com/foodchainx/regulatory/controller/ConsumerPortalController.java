package com.foodchainx.regulatory.controller;

import com.cts.foodchainx.dto.tracerecord.TraceRecordResponseDto;
import com.cts.foodchainx.exception.BatchNotFoundException;
import com.foodchainx.regulatory.service.TraceabilityService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * REST controller for the Consumer Transparency Portal.
 * provides endpoints for traceability, QR code generation, and product history
 * specifically designed for end-consumer access.
 */

@RestController
@RequestMapping("/api/consumer")
@RequiredArgsConstructor
@Slf4j
public class ConsumerPortalController {

    private final TraceabilityService traceabilityService;

    /**
     * Retrieves the most recent traceability data for a specific production batch.
     * This includes the current location, status, and quality certification details.
     *
     * @param batchId the unique identifier of the production batch
     * @return a {@link ResponseEntity} containing the {@link TraceRecordResponseDto}
     * @throws BatchNotFoundException if no record exists for the batchId
     */
    @GetMapping("/trace/{identifier}")
    @ResponseStatus(HttpStatus.OK)
    public ResponseEntity<TraceRecordResponseDto> getTraceRecord(@PathVariable String identifier) {
        log.info("REST request to get traceability data for Identifier: {}", identifier);
        return ResponseEntity.ok(traceabilityService.getTraceabilityData(identifier));
    }

    /**
     * Generates a formatted string payload intended for QR code generation.
     * The payload contains a piped string (e.g., FCX|BatchID|Status|...) that can be
     * easily parsed by mobile scanners to display product details offline.
     *
     * @param batchId the unique identifier of the production batch
     * @return a {@link ResponseEntity} containing the raw QR payload string
     */
    @GetMapping("/qr/{batchId}")
    @ResponseStatus(HttpStatus.OK)
    public ResponseEntity<String> getQrCodePayload(@PathVariable UUID batchId) {
        log.info("REST request to generate QR payload for Batch ID: {}", batchId);
        return ResponseEntity.ok(traceabilityService.generateQrPayload(batchId));
    }

    /**
     * Retrieves the full journey history of a production batch.
     * Returns a chronological list of all movements (TraceRecords) from farm to current state.
     *
     * @param batchId the unique identifier of the production batch
     * @return a {@link ResponseEntity} containing a {@link List} of {@link TraceRecordResponseDto}
     */
    @GetMapping("/history/{batchId}")
    @ResponseStatus(HttpStatus.OK)
    public ResponseEntity<List<TraceRecordResponseDto>> getBatchHistory(@PathVariable UUID batchId) {
        log.info("REST request to get full history for Batch ID: {}", batchId);
        return ResponseEntity.ok(traceabilityService.getBatchHistory(batchId));
    }

    /**
     * Internal endpoint used by other microservices to update the batch journey.
     * Captures the specific actors (Distributor, Retailer, Consumer) involved at each step.
     */
    @PutMapping("/trace/{batchId}/status")
    public ResponseEntity<Void> updateTraceStatus(
            @PathVariable UUID batchId,
            @RequestParam String status,
            @RequestParam(required = false) UUID distributorId,
            @RequestParam(required = false) UUID retailerId,
            @RequestParam(required = false) UUID consumerId) {
        
        log.info("Updating trace for batch {} to {} | Dist: {}, Ret: {}, Cons: {}", 
                 batchId, status, distributorId, retailerId, consumerId);
        
        traceabilityService.updateBatchStatus(batchId, status, distributorId, retailerId, consumerId);
        return ResponseEntity.ok().build();
    }
}
