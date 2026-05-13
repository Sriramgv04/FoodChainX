package com.cts.foodchainx.logistics.repository;

import com.cts.foodchainx.logistics.model.Shipment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.UUID;
import java.util.List;
import java.util.Optional;

/**
 * Repository interface for {@link Shipment} entities.
 * Provides standard CRUD operations and custom search capabilities for tracking 
 * product movement across the supply chain.
 */
@Repository
public interface ShipmentRepository extends JpaRepository<Shipment, UUID> {

    /**
     * Retrieves all shipments associated with a specific distributor.
     *
     * @param distributorId The unique UUID of the distributor.
     * @return A list of shipments managed by the given distributor.
     */
    List<Shipment> findByDistributorId(UUID distributorId);

    /**
     * Filters shipments based on their current operational status.
     *
     * @param status The status string (e.g., "IN_TRANSIT", "PENDING", "DELIVERED").
     * @return A list of shipments matching the specified status.
     */
    List<Shipment> findByStatus(String status);

    Optional<Shipment> findByBatchId(UUID batchId);
}