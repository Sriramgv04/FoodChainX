package com.cts.foodchainx.inventory_sale.repository;
import com.cts.foodchainx.inventory_sale.model.Inventory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

/**
 * Repository interface for managing Inventory entities.
 */
@Repository
public interface InventoryRepository extends JpaRepository<Inventory, UUID> {

    /**
     * Retrieves inventory by retailer ID.
     */
    List<Inventory> findByRetailerId(UUID retailerId);
}
