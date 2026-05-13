package com.foodchainx.regulatory.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.foodchainx.regulatory.model.TraceRecord;

/**
 * Repository interface for {@link TraceRecord} entities.
 * provides abstraction for database operations related to tracking the movement
 * and status of production batches across the foodchainx supply chain.
 */
@Repository
public interface TraceRecordRepository extends JpaRepository<TraceRecord, UUID> {

    /**
     * Retrieves a complete list of traceability records for a specific production batch.
     * The results are sorted primarily by date in descending order, and secondarily by 
     * Trace ID in descending order to ensure the most recent events appear first.
     *
     * @param productionId the unique ID of the {@link ProductionBatch}
     * @return a {@link List} of {@link TraceRecord} objects representing the batch's journey
     */
    //List<TraceRecord> findByProductionBatch_ProductionIdOrderByDateDescTraceIdDesc(UUID productionId);

    List<TraceRecord> findByBatchIdOrderByDateDesc(UUID batchId);
}
