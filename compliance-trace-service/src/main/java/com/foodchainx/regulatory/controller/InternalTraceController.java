package com.foodchainx.regulatory.controller;

import java.util.UUID;

import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.foodchainx.regulatory.model.TraceRecord;
import com.foodchainx.regulatory.repository.TraceRecordRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@RestController
@RequestMapping("/api/regulatory/trace")
@RequiredArgsConstructor
@Slf4j
public class InternalTraceController {

    private final TraceRecordRepository traceRecordRepository;

    @PutMapping("/{batchId}/status")
    public void updateStatus(@PathVariable UUID batchId, @RequestParam String status, @RequestParam(required = false) UUID farmId, @RequestParam(required = false) UUID distributorId, // ADD THIS
            @RequestParam(required = false) UUID retailerId, 
            @RequestParam(required = false) UUID consumerId) {
        
        // 1. Try to find the existing journey
        TraceRecord existing = traceRecordRepository.findByBatchIdOrderByDateDesc(batchId)
                .stream().findFirst()
                .orElse(null);

        TraceRecord.TraceRecordBuilder builder = TraceRecord.builder()
                .batchId(batchId)
                .status(com.cts.foodchainx.enums.TraceStatus.valueOf(status))
                .date(java.time.LocalDateTime.now());

        // Farm ID: Use param (usually for HARVESTED), otherwise copy from previous
        builder.farmId(farmId != null ? farmId : (existing != null ? existing.getFarmId() : null));
        
        // Distributor ID: Use param (usually for IN_TRANSIT), otherwise copy from previous
        builder.distributorId(distributorId != null ? distributorId : (existing != null ? existing.getDistributorId() : null));
        
        // Retailer ID: Use param (usually for ON_SHELF), otherwise copy from previous
        builder.retailerId(retailerId != null ? retailerId : (existing != null ? existing.getRetailerId() : null));
        
        // Consumer ID: Use param (usually for SOLD)
        builder.consumerId(consumerId != null ? consumerId : (existing != null ? existing.getConsumerId() : null));

        if (existing == null) {
            log.info("Initial record for Batch {}: Initializing journey.", batchId);
        }

        traceRecordRepository.save(builder.build());
        log.info("Updated trace for Batch {} to status {}. IDs saved: Dist={}, Ret={}, Cons={}", 
                 batchId, status, distributorId, retailerId, consumerId);
    }
}
