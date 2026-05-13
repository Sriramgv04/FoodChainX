package com.cts.foodchainx.inventory_sale.repository;

import com.cts.foodchainx.inventory_sale.model.Sale;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

/**
 * Repository for Sale entity.
 */
@Repository
public interface SaleRepository extends JpaRepository<Sale, UUID> {

    /**
     * Find sales by inventory
     */
    List<Sale> findByInventoryId(UUID inventoryId);

    /**
     * Find sales by consumer
     */
    List<Sale> findByConsumerId(UUID consumerId);

    /**
     * Find sales by multiple inventory IDs (used for retailer-scoped sales lookup)
     */
    List<Sale> findByInventoryIdIn(List<UUID> inventoryIds);
}