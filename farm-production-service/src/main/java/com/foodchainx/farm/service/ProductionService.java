package com.foodchainx.farm.service;

import java.util.List;
import java.util.UUID;

import com.cts.foodchainx.dto.batch.BatchDetailResponseDto;
import com.cts.foodchainx.dto.batch.BatchRequestDto;
import com.cts.foodchainx.dto.batch.BatchResponseDto;
import com.cts.foodchainx.dto.quality.QualityRequestDto;

/**
 * Service interface for managing the lifecycle of Production Batches.
 * <p>
 * This service handles the end-to-end production workflow, including harvest 
 * creation and quality inspections. It provides the data points consumed 
 * by the Regulatory module for supply chain transparency.
 * </p>
 */
public interface ProductionService {

    /**
     * Creates a new production batch for a specific farm.
     * <p>
     * Initializes a harvest record with a UUID that serves as the 'Entity_ID' 
     * for future regulatory compliance audits.
     * </p>
     *
     * @param dto The {@link BatchRequestDto} containing harvest details.
     * @return A {@link BatchResponseDto} with the assigned UUID and initial status.
     */
    BatchResponseDto createBatch(BatchRequestDto dto, String email);

    /**
     * Performs a quality inspection on a batch and updates its traceability record.
     * <p>
     * The results of this operation are critical for the Regulatory Service 
     * to determine the safety status of the batch.
     * </p>
     *
     * @param dto The {@link QualityRequestDto} containing findings and inspector data.
     * @return A message string confirming the inspection result and trace update.
     */
    String performQualityCheck(QualityRequestDto dto, String email);

    /**
     * Retrieves comprehensive batch details, including farm info and all quality logs.
     *
     * @param batchId The unique UUID of the production batch.
     * @return A {@link BatchDetailResponseDto} containing full batch data.
     */
    BatchDetailResponseDto getBatchDetail(UUID batchId);

    /**
     * Retrieves basic ID and status for a specific batch.
     *
     * @param batchId The unique UUID of the production batch.
     * @return A {@link BatchResponseDto} containing UUID and status.
     */
    BatchResponseDto getBatchById(UUID batchId);

    /**
     * Retrieves all batches associated with a specific farm.
     * <p>
     * Queries the production database using the Farm's unique identifier.
     * </p>
     *
     * @param farmId The unique UUID of the farm.
     * @return A list of {@link BatchResponseDto} objects.
     */
    List<BatchResponseDto> getBatchesByFarm(UUID farmId);

    List<BatchResponseDto> getPendingBatches();

    /**
     * Removes a production batch from the system.
     * <p>
     * Logic should prevent deletion of batches that have active regulatory audits.
     * </p>
     *
     * @param batchId The unique UUID of the batch to delete.
     * @return A confirmation message string.
     */
    String deleteBatch(UUID batchId);

    /**
     * Retrieves all batches with quality status PASSED — ready for shipment.
     * <p>
     * Consumed by the Logistics service (via Feign) to populate the
     * "available batches" dropdown before creating a shipment.
     * </p>
     *
     * @return A list of {@link BatchDetailResponseDto} for every PASSED batch,
     *         including crop type, quantity, findings, and originating farm info.
     */
    List<BatchDetailResponseDto> getAvailableBatches();

    UUID getBatchIdByTrackingAlias(String alias);
}
