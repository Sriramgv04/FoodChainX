package com.foodchainx.farm.repository;
 

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.cts.foodchainx.enums.CertificationStatus;
import com.foodchainx.farm.model.Farm;

/**
 * Repository interface for {@link Farm} entity.
 * Refactored to use UUID as the primary key and support distributed 
 * farmer identification in a microservice architecture.
 */
@Repository
public interface FarmRepository extends JpaRepository<Farm, UUID> {

    /**
     * Finds all farms belonging to a specific farmer using their UUID.
     * <p>
     * In the microservice version, we query directly by the farmerId field
     * rather than traversing a User object.
     * </p>
     * * @param farmerId The unique identifier (UUID) of the farmer.
     * @return A list of farms associated with the given farmer ID, ordered by farmId descending (latest first).
     */
    List<Farm> findByFarmerIdOrderByFarmIdDesc(UUID farmerId);

    /**
     * Finds all farms based on their current certification status.
     * <p>
     * Primarily used by the Regulatory service to identify farms 
     * awaiting approval or those that have been rejected.
     * </p>
     * * @param certificationStatus The status to filter by (PENDING, APPROVED, REJECTED).
     * @return A list of farms matching the specified status, ordered by farmId descending (latest first).
     */
    List<Farm> findByCertificationStatusOrderByFarmIdDesc(CertificationStatus certificationStatus);

    long countByCertificationStatus(CertificationStatus status);
}
