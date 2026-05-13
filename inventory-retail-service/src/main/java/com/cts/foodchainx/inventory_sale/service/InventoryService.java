package com.cts.foodchainx.inventory_sale.service;

import com.cts.foodchainx.dto.inventory.InventoryRequestDTO;
import com.cts.foodchainx.inventory_sale.model.Inventory;

import java.util.List;
import java.util.UUID;

/**
 * Service interface for managing retailer inventory.
 */
public interface InventoryService {

    /**
     * Creates inventory.
     */
    Inventory createInventory(InventoryRequestDTO request);

    /**
     * Retrieves inventory by ID.
     */
    Inventory getInventory(UUID id);

    /**
     * Retrieves all inventory.
     */
    List<Inventory> getAllInventory();

    /**
     * Retrieves inventory by retailer ID.
     */
    List<Inventory> getInventoryByRetailer(UUID retailerId);
}