package com.cts.foodchainx.inventory_sale.controller;

import com.cts.foodchainx.dto.inventory.InventoryRequestDTO;
import com.cts.foodchainx.inventory_sale.model.Inventory;
import com.cts.foodchainx.inventory_sale.service.InventoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

/**
 * REST Controller for managing retailer inventory.
 */
@RestController
@RequestMapping("/api/inventory")
@RequiredArgsConstructor
public class InventoryController {

    private final InventoryService inventoryService;

    /**
     * Creates inventory.
     */
    @PostMapping
    @PreAuthorize("hasAnyAuthority('RETAILER', 'ROLE_RETAILER', 'ADMIN', 'ROLE_ADMIN', 'DISTRIBUTOR', 'ROLE_DISTRIBUTOR')")
    public Inventory createInventory(@RequestBody InventoryRequestDTO request) {
        return inventoryService.createInventory(request);
    }

    /**
     * Retrieves inventory by ID.
     */
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyAuthority('RETAILER', 'ROLE_RETAILER', 'ADMIN', 'ROLE_ADMIN', 'REGULATOR', 'ROLE_REGULATOR')")
    public Inventory getInventory(@PathVariable UUID id) {
        return inventoryService.getInventory(id);
    }

    /**
     * Retrieves all inventory.
     */
    @GetMapping
    @PreAuthorize("hasAnyAuthority('RETAILER', 'ROLE_RETAILER', 'ADMIN', 'ROLE_ADMIN', 'REGULATOR', 'ROLE_REGULATOR')")
    public List<Inventory> getAllInventory() {
        return inventoryService.getAllInventory();
    }

    /**
     * Retrieves inventory by retailer ID.
     */
    @GetMapping("/retailer/{retailerId}")
    @PreAuthorize("hasAnyAuthority('RETAILER', 'ROLE_RETAILER', 'ADMIN', 'ROLE_ADMIN', 'REGULATOR', 'ROLE_REGULATOR')")
    public List<Inventory> getByRetailer(@PathVariable UUID retailerId) {
        return inventoryService.getInventoryByRetailer(retailerId);
    }
}