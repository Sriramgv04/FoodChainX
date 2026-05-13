package com.foodchainx.farm.controller;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.cts.foodchainx.dto.quality.QualityRequestDto;
import com.cts.foodchainx.dto.quality.QualityResponseDto;
import com.cts.foodchainx.enums.QualityStatus;
import com.foodchainx.farm.service.ProductionService;
import com.foodchainx.farm.service.QualityCheckService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@RestController
/**
 * UPDATED: Changed from /api/v1/quality-checks to /api/farm/quality-checks
 * This aligns with the Gateway's path predicate: /api/farm/**
 */
@RequestMapping("/api/farm/quality-checks")
@RequiredArgsConstructor
@Slf4j
public class QualityController {

    private final QualityCheckService qualityCheckService;
    private final ProductionService productionService;

    /**
     * POST http://localhost:8090/api/farm/quality-checks/inspect
     * Restricted to REGULATOR.
     */
    @PostMapping("/inspect")
    @PreAuthorize("hasRole('REGULATOR')") 
    public ResponseEntity<String> performInspection(@Valid @RequestBody QualityRequestDto dto, Authentication authentication) {
        log.info("Regulator performing inspection on Batch UUID: {}", dto.getBatchId());
        String email = authentication.getName();
        String result = productionService.performQualityCheck(dto, email);
        return ResponseEntity.ok(result);
    }

    /**
     * GET http://localhost:8090/api/farm/quality-checks/status/{status}
     * Accessible by REGULATOR or FARMER.
     */
    @GetMapping("/status/{status}")
    @PreAuthorize("hasRole('REGULATOR') or hasRole('FARMER')")
    public ResponseEntity<List<QualityResponseDto>> getInspectionsByStatus(@PathVariable QualityStatus status) {
        log.info("Fetching inspections with status: {}", status);
        List<QualityResponseDto> inspections = qualityCheckService.getInspectionsByStatus(status);
        return ResponseEntity.ok(inspections);
    }

    /**
     * DELETE http://localhost:8090/api/farm/quality-checks/{qualityId}
     * Restricted to REGULATOR.
     */
    @DeleteMapping("/{qualityId}")
    @PreAuthorize("hasRole('REGULATOR')")
    public ResponseEntity<String> deleteQualityLog(@PathVariable @NotNull UUID qualityId) {
        log.warn("Regulator deleting Quality Log UUID: {}", qualityId);
        String message = qualityCheckService.removeQualityLog(qualityId);
        return ResponseEntity.ok(message);
    }

    @GetMapping("/latest/{batchId}")
    @PreAuthorize("hasRole('FARMER') or hasRole('REGULATOR')")
    public ResponseEntity<QualityResponseDto> getLatestQualityCheck(@PathVariable UUID batchId) {
        log.info("Fetching latest quality check for batch: {}", batchId);
        
        // We fetch the latest passed inspection or just the most recent one
        List<QualityResponseDto> logs = qualityCheckService.getInspectionsByStatus(null); // Assuming null gets all
        
        // Filter for the specific batch and get the first one
        return logs.stream()
            .filter(log -> batchId.equals(log.getBatchId())) // This now works!
            .findFirst()
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.ok(new QualityResponseDto(
                    null, batchId, LocalDate.now(), QualityStatus.PENDING, "No inspection recorded yet."
            )));
    }
}