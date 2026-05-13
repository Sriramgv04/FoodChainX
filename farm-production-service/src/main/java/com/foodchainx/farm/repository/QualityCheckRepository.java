package com.foodchainx.farm.repository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.cts.foodchainx.enums.QualityStatus;
import com.foodchainx.farm.model.QualityCheck;

/**
 * Repository interface for {@link QualityCheck} entities.
 * Refactored to support UUID primary keys and decoupled Batch references
 * for the microservices-based Quality Control module.
 */
@Repository
public interface QualityCheckRepository extends JpaRepository<QualityCheck, UUID> {

    /**
     * Retrieves all quality inspection logs that match a specific status.
     * <p>
     * Primarily used for reporting and identifying batches that 
     * failed inspection (REJECTED) or passed (PASSED).
     * </p>
     * @param status The outcome of the inspection.
     * @return A list of quality checks matching the given status, ordered by qualityId descending (latest first).
     */
    List<QualityCheck> findByStatusOrderByQualityIdDesc(QualityStatus status);

    /**
     * Retrieves the most recent quality check performed on a specific production batch.
     * <p>
     * <b>Microservice Refactoring:</b>
     * 1. Querying directly by the batchId field (UUID).
     * 2. Sorting by the inspection 'date' column in descending order.
     * 3. Returning the top (First) record to get the latest status.
     * </p>
     * @param batchId The unique UUID of the production batch.
     * @return An Optional containing the latest inspection log.
     */
    List<QualityCheck> findByBatchId(UUID batchId);
    Optional<QualityCheck> findFirstByBatchIdOrderByDateDesc(UUID batchId);

    void deleteByBatchId(UUID batchId);
}
