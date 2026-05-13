package com.cts.foodchainx.inventory_sale.controller;

import com.cts.foodchainx.dto.sale.SaleRequestDTO;
import com.cts.foodchainx.inventory_sale.model.Sale;
import com.cts.foodchainx.inventory_sale.service.SaleService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

/**
 * REST Controller for processing retail sales.
 * Handles consumer purchase requests and triggers inventory deduction.
 */
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/sale")
public class SaleController {

    private final SaleService saleService;

    /**
     * Creates a new sale and deducts stock from inventory.
     */
    @PostMapping
    @PreAuthorize("hasAnyAuthority('RETAILER', 'ROLE_RETAILER', 'ADMIN', 'ROLE_ADMIN')")
    public Sale createSale(@RequestBody SaleRequestDTO request) {
        return saleService.createSale(request);
    }

    /**
     * Retrieves all sale records.
     */
    @GetMapping
    @PreAuthorize("hasAnyAuthority('RETAILER', 'ROLE_RETAILER', 'ADMIN', 'ROLE_ADMIN', 'REGULATOR', 'ROLE_REGULATOR')")
    public List<Sale> getAllSales() {
        return saleService.getAllSales();
    }

    /**
     * Retrieves sales for a specific inventory item.
     */
    @GetMapping("/inventory/{inventoryId}")
    @PreAuthorize("hasAnyAuthority('RETAILER', 'ROLE_RETAILER', 'ADMIN', 'ROLE_ADMIN', 'REGULATOR', 'ROLE_REGULATOR')")
    public List<Sale> getSalesByInventory(@PathVariable UUID inventoryId) {
        return saleService.getSalesByInventoryId(inventoryId);
    }

    /**
     * Retrieves all sales belonging to a specific retailer's inventory.
     */
    @GetMapping("/retailer/{retailerId}")
    @PreAuthorize("hasAnyAuthority('RETAILER', 'ROLE_RETAILER', 'ADMIN', 'ROLE_ADMIN', 'REGULATOR', 'ROLE_REGULATOR')")
    public List<Sale> getSalesByRetailer(@PathVariable UUID retailerId) {
        return saleService.getSalesByRetailerId(retailerId);
    }
}
