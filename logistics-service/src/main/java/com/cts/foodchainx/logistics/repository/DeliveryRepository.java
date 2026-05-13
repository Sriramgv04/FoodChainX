package com.cts.foodchainx.logistics.repository;

import com.cts.foodchainx.logistics.model.Delivery;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.UUID;
import java.util.List;
import java.util.Optional;

/**
 * Repository interface for {@link Delivery} entities.
 * Manages the final records of product handovers from distributors to retailers.
 */
@Repository
public interface DeliveryRepository extends JpaRepository<Delivery, UUID> {

    /**
     * Finds the delivery record associated with a specific shipment.
     *
     * @param shipmentId The unique UUID of the shipment.
     * @return A list containing the delivery record for the specified shipment.
     */
    Optional<Delivery> findByShipmentId(UUID shipmentId);

    /**
     * Retrieves all delivery records for a specific retailer.
     *
     * @param retailerId The unique UUID of the retailer.
     * @return A list of deliveries received by the retailer.
     */
    List<Delivery> findByRetailerId(UUID retailerId);
}