package com.cts.foodchainx.logistics.repository;

import com.cts.foodchainx.logistics.model.Warehouse;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.UUID;
import java.util.List;

/**
 * Repository interface for {@link Warehouse} entities.
 * Handles persistence logic for storage facilities, allowing for capacity 
 * management and location-based tracking.
 */
@Repository
public interface WarehouseRepository extends JpaRepository<Warehouse, UUID> {

    /**
     * Retrieves a list of warehouses owned or operated by a specific distributor.
     *
     * @param distributorId The unique UUID of the distributor.
     * @return A list of warehouses belonging to the distributor.
     */
    List<Warehouse> findByDistributorId(UUID distributorId);

    /**
     * Finds warehouses based on their availability or operational status.
     *
     * @param status The status of the warehouse (e.g., "AVAILABLE", "FULL").
     * @return A list of warehouses matching the status criteria.
     */
    List<Warehouse> findByStatus(String status);
}