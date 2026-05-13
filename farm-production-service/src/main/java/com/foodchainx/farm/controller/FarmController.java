package com.foodchainx.farm.controller;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.cts.foodchainx.dto.farm.FarmRequestDto;
import com.cts.foodchainx.dto.farm.FarmResponseDto;
import com.cts.foodchainx.enums.CertificationStatus;
import com.foodchainx.farm.client.IamClient;
import com.foodchainx.farm.model.Farm;
import com.foodchainx.farm.repository.FarmRepository;
import com.foodchainx.farm.service.FarmService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@RestController
/** * CHANGED: Base path updated from /api/v1/farms to /api/farm 
 * to match Gateway's 'farm-service' route predicate.
 */
@RequestMapping("/api/farm") 
@Slf4j
@RequiredArgsConstructor
public class FarmController {

    private final FarmService farmService;
    private final FarmRepository farmRepository;
    private final IamClient iamClient;
    

    /**
     * Registers a new farm.
     * Accessible via: POST http://localhost:8090/api/farm/register
     */
    @PostMapping("/register")
    @PreAuthorize("hasRole('FARMER')")
    public ResponseEntity<FarmResponseDto> registerFarm(
            @Valid @RequestBody FarmRequestDto request, 
            Authentication authentication) {
        
        String farmerEmail = authentication.getName(); 
        log.info("Registering farm for farmer: {}", farmerEmail);
        
        return ResponseEntity.status(201).body(farmService.creatingfarm(request, farmerEmail));
    }

    /**
     * Returns farms based on role:
     * - If FARMER: Returns their own registered farms.
     * - If REGULATOR: Returns ALL farms (for auditing purposes).
     */
    @GetMapping("/my-farms")
    @PreAuthorize("hasAnyRole('FARMER', 'REGULATOR')") // FIX: Use hasAnyRole for multiple roles
    public ResponseEntity<List<FarmResponseDto>> getMyFarms(Authentication authentication) {
        String email = authentication.getName();
        
        // Check if the user is a Regulator to determine data scoping
        boolean isRegulator = authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_REGULATOR"));

        log.info("Fetching farms for user: {} (IsRegulator: {})", email, isRegulator);
        return ResponseEntity.ok(farmService.getFarmsForDashboard(email, isRegulator));
    }

    /**
     * Regulator updates farm status.
     * Accessible via: PATCH http://localhost:8090/api/farm/{farmId}/status
     */
    @PatchMapping("/{farmId}/status")
    @PreAuthorize("hasRole('REGULATOR')") 
    public ResponseEntity<FarmResponseDto> updateStatus(
            @PathVariable UUID farmId, 
            @RequestParam CertificationStatus status,
            Authentication authentication) {

        if (status == CertificationStatus.APPROVED) {
        throw new AccessDeniedException("Farms can only be APPROVED via a completed Compliance Audit.");
    }
        
        String regulatorEmail = authentication.getName();
        log.info("Regulator updating Farm ID: {} to {}", farmId, status);
        return ResponseEntity.ok(farmService.updateStatus(farmId, status, regulatorEmail));
    }

    /**
     * INTERNAL ENDPOINT: Called ONLY by Regulatory Service via Feign.
     * This bypasses the manual approval block.
     * Path: PUT http://localhost:8090/api/farm/internal/{farmId}/status
     */
    @PutMapping("/internal/{farmId}/status")
    public ResponseEntity<FarmResponseDto> updateFarmStatusInternal(
            @PathVariable UUID farmId, 
            @RequestParam CertificationStatus status) {
        
        log.info("INTERNAL FEIGN CALL: Auto-approving Farm ID: {}", farmId);
        // Use a system identifier for the audit log
        return ResponseEntity.ok(farmService.updateStatus(farmId, status, "SYSTEM_INTERNAL_AUDIT"));
    }

    /**
     * Accessible via: DELETE http://localhost:8090/api/farm/{farmId}
     */
    @DeleteMapping("/{farmId}")
    @PreAuthorize("hasRole('FARMER') or hasRole('REGULATOR')")
    public ResponseEntity<String> removeFarm(
            @PathVariable UUID farmId, 
            Authentication authentication) {
        
        return ResponseEntity.ok(farmService.deleteFarm(farmId, authentication.getName()));
    }

    @GetMapping("/internal/{farmId}")
    public ResponseEntity<FarmResponseDto> getFarmByIdInternal(@PathVariable UUID farmId) {
        return ResponseEntity.ok(farmService.getFarmById(farmId));
    }

    /**
     * INTERNAL ENDPOINT: Called by Regulatory Service to resolve Farm IDs to Names.
     * Path: GET http://localhost:8090/api/farm/internal/{farmId}/name
     */
    @GetMapping("/internal/{farmId}/name")
    public ResponseEntity<String> getFarmName(@PathVariable UUID farmId) {
        // Use your existing farmService to fetch the data
        try {
            var farm = farmService.getFarmById(farmId);
            return ResponseEntity.ok(farm.getName());
        } catch (Exception e) {
            log.error("Failed to resolve farm name for ID: {}", farmId);
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/stats")
    public Map<String, Object> getProductionStats() {
        Map<String, Object> stats = new HashMap<>();
        // Calculate these using your farmRepository
        long totalBatches = farmRepository.count(); 
        long passedBatches = farmRepository.countByCertificationStatus(CertificationStatus.APPROVED);
        
        stats.put("totalBatchesProduced", totalBatches);
        stats.put("harvestQualityPassRate", totalBatches > 0 ? (passedBatches * 100 / totalBatches) + "%" : "0%");
        return stats;
    }

    @GetMapping("/internal/{farmId}/farmer-name")
    public ResponseEntity<String> getFarmerNameByFarmId(@PathVariable UUID farmId) {
        try {
            FarmResponseDto farm = farmService.getFarmById(farmId);
            
            // Use an IamClient to fetch the name from your IAM service
            Map<String, String> details = iamClient.getUserDetails(farm.getFarmerId()); 
            return ResponseEntity.ok(details.get("name"));
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/internal/all-ids")
    public ResponseEntity<List<UUID>> getAllFarmerIds() {
        return ResponseEntity.ok(farmRepository.findAll().stream()
                .map(Farm::getFarmId)
                .toList());
    }
}
