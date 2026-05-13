package com.cts.foodchainx.logistics.client;

import com.cts.foodchainx.dto.inventory.InventoryRequestDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

/**
 * Feign client to communicate with the Inventory microservice.
 */
@FeignClient(name = "inventory-sale-service", fallback = InventoryServiceClientFallback.class)
public interface InventoryServiceClient {

    /**
     * Registers new inventory at a retail location.
     * Maps to: POST /api/inventory
     */
    @PostMapping("/api/inventory")
    void addInventory(@RequestBody InventoryRequestDTO inventoryRequest);
}