package com.foodchainx.farm.serviceimpl;

import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.cts.foodchainx.dto.farm.FarmRequestDto;
import com.cts.foodchainx.dto.farm.FarmResponseDto;
import com.cts.foodchainx.enums.CertificationStatus;
import com.cts.foodchainx.exception.FarmNotFoundException;
import com.foodchainx.farm.client.AuditServiceClient;
import com.foodchainx.farm.client.UserClient;
import com.foodchainx.farm.model.Farm;
import com.foodchainx.farm.repository.FarmRepository;
import com.foodchainx.farm.service.FarmService;

import jakarta.validation.constraints.NotNull;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * Implementation of FarmService for a distributed architecture.
 * Decoupled from the User entity, using UUIDs for cross-service tracking.
 */
@Service
@Slf4j
@RequiredArgsConstructor
public class FarmServiceImpl implements FarmService {

    private final FarmRepository farmRepository;
    
    // Replace UserRepository with Feign Clients
    private final UserClient userClient; 
    private final AuditServiceClient auditClient; 

    @Override
    @Transactional
    public FarmResponseDto creatingfarm(FarmRequestDto request, String email) {
        log.info("Creating a new microservice-aligned farm for user: {}", email);

        // 1. CALL EXTERNAL IAM SERVICE via Feign to get the User's UUID
        UUID farmerId = userClient.getUserIdByEmail(email);
        if (farmerId == null) {
            throw new IllegalStateException("Could not resolve farmer identity. Farm registration aborted.");
        }

        // 2. Build Entity using raw UUID instead of User Object
        Farm farmEntity = Farm.builder()
                .name(request.getName())
                .location(request.getLocation())
                .certificationStatus(CertificationStatus.PENDING)
                .farmerId(farmerId) // Storing the reference ID
                .build();

        Farm savedFarm = farmRepository.save(farmEntity);
        
        // 3. Optional: Manual Audit Log via Feign if not using Aspect
        auditClient.sendAuditLog(java.util.Map.of(
            "action", "CREATE_FARM",
            "resource", savedFarm.getName(),
            "email", email
        ));
        return mapToResponseDto(savedFarm);
    }

    @Override
    public List<FarmResponseDto> getAllFarmsByFarmerEmail(String email) {
        // Fetch UUID from IAM first
        UUID farmerId = userClient.getUserIdByEmail(email);
        
        return farmRepository.findByFarmerIdOrderByFarmIdDesc(farmerId).stream()
                    .map(this::mapToResponseDto)
                    .toList();
    }

    @Override
    public FarmResponseDto getFarmById(@NotNull UUID farmId) {
        Farm farm = farmRepository.findById(farmId)
                .orElseThrow(() -> new FarmNotFoundException(farmId));
        return mapToResponseDto(farm);
    }

    @Override
    public List<FarmResponseDto> getFarmsByCertificationStatus(CertificationStatus status) {
        return farmRepository.findByCertificationStatusOrderByFarmIdDesc(status).stream()
                .map(this::mapToResponseDto)
                .toList();
    }

    @Override
    @Transactional
    public FarmResponseDto updateStatus(@NotNull UUID farmId, CertificationStatus newStatus, String regulatorEmail) {
        Farm farm = farmRepository.findById(farmId)
                .orElseThrow(() -> new FarmNotFoundException(farmId));

        farm.setCertificationStatus(newStatus);
        Farm updatedFarm = farmRepository.save(farm);

        // ADD THIS: Send Audit Log to IAM Service
        try {
            auditClient.sendAuditLog(java.util.Map.of(
                "action", "UPDATE_FARM_STATUS",
                "resource", "Farm: " + updatedFarm.getName() + " -> " + newStatus,
                "email", regulatorEmail
            ));
        } catch (Exception e) {
            log.warn("Failed to send audit log: {}", e.getMessage());
        }

        return mapToResponseDto(updatedFarm);
    }

    @Override
    public String deleteFarm(@NotNull UUID farmId, String email) {
        Farm farm = farmRepository.findById(farmId)
                .orElseThrow(() -> new FarmNotFoundException(farmId));
        
        // Security Check: Get the requester's UUID from IAM to compare
        UUID requesterId = userClient.getUserIdByEmail(email);
        
        if (!farm.getFarmerId().equals(requesterId)) {
            throw new IllegalArgumentException("Unauthorized: You do not own this farm.");
        }
        
        farmRepository.delete(farm);
        return "Farm removed.";
    }

    private FarmResponseDto mapToResponseDto(Farm farm) {
        FarmResponseDto dto = new FarmResponseDto();
        dto.setFarmId(farm.getFarmId());
        dto.setName(farm.getName());
        dto.setLocation(farm.getLocation());
        dto.setCertificationStatus(farm.getCertificationStatus().name());
        dto.setFarmerId(farm.getFarmerId());
        return dto;
    }

    @Override
    public List<FarmResponseDto> getFarmsForDashboard(String email, boolean isRegulator) {
        if (isRegulator) {
            log.info("Regulator access: Fetching all farms for oversight.");
            // Fetch everything or just PENDING farms depending on your preference
            return farmRepository.findAll().stream()
                    .map(this::mapToResponseDto)
                    .toList();
        }

        // Standard Farmer logic: Fetch by their specific UUID
        UUID farmerId = userClient.getUserIdByEmail(email);
        return farmRepository.findByFarmerIdOrderByFarmIdDesc(farmerId).stream()
                .map(this::mapToResponseDto)
                .toList();
    }
}