package com.foodchainx.farm.service;

import java.util.List;
import java.util.UUID;

import com.cts.foodchainx.dto.farm.FarmRequestDto;
import com.cts.foodchainx.dto.farm.FarmResponseDto;
import com.cts.foodchainx.enums.CertificationStatus;

/**
 * Service interface for Farm management.
 * * This interface utilizes Common DTOs to ensure a standardized data 
 * contract across all microservices in the FoodChainX ecosystem.
 */
public interface FarmService {

    /**
     * Registers a farm using a Common Request DTO.
     */
    public FarmResponseDto creatingfarm(FarmRequestDto request, String email);

    /**
     * Returns a list of Common Response DTOs for a specific farmer.
     */
    public List<FarmResponseDto> getAllFarmsByFarmerEmail(String email);

    /**
     * Retrieves a farm by UUID, returning a Common Response DTO.
     */
    public FarmResponseDto getFarmById(UUID farmId);

    /**
     * Filters farms by status using shared Enums and DTOs.
     */
    public List<FarmResponseDto> getFarmsByCertificationStatus(CertificationStatus status);

    /**
     * Updates status and returns the updated Common DTO.
     */
    public FarmResponseDto updateStatus(UUID farmId, CertificationStatus newStatus, String regulatorEmail);

    /**
     * Deletes a farm record identified by its UUID.
     */
    public String deleteFarm(UUID farmId, String email);

    public List<FarmResponseDto> getFarmsForDashboard(String email, boolean isRegulator);
}
