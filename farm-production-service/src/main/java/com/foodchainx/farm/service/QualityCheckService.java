package com.foodchainx.farm.service;

import java.util.List;
import java.util.UUID;

import com.cts.foodchainx.dto.quality.QualityRequestDto;
import com.cts.foodchainx.dto.quality.QualityResponseDto;
import com.cts.foodchainx.enums.QualityStatus;

/**
 * Service Interface for managing Quality Inspections and Compliance.
 * <p>
 * This service provides the critical data layer for food safety audits. 
 * The inspection logs generated here are directly consumed by the 
 * Regulatory Transparency module via Feign Clients.
 * </p>
 */
public interface QualityCheckService {

    /**
     * Performs a batch inspection and updates the traceability record.
     * <p>
     * The QualityRequestDto now carries UUIDs for both the 'batchId' and 'inspectorId'
     * to maintain consistency across microservice boundaries.
     * </p>
     *
     * @param dto Data transfer object containing Batch UUID, Inspector UUID, and findings.
     * @return Success message including the new status of the batch.
     */
    String inspectBatch(QualityRequestDto dto);

    /**
     * Retrieves a list of inspections filtered by their status.
     * <p>
     * Useful for identifying all 'REJECTED' units to prevent them from 
     * moving further down the supply chain.
     * </p>
     *
     * @param status The quality status to filter by (e.g., PASSED, REJECTED).
     * @return List of {@link QualityResponseDto} containing summary data.
     */
    List<QualityResponseDto> getInspectionsByStatus(QualityStatus status);

    /**
     * Removes a specific quality log and reverts the associated batch status.
     *
     * @param qualityId The unique UUID of the quality log to be deleted.
     * @return Confirmation message of the deletion and status reset.
     */
    String removeQualityLog(UUID qualityId);
}
