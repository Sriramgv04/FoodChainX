package com.cts.foodchainx.inventory_sale.service;

import com.cts.foodchainx.dto.sale.SaleRequestDTO;
import com.cts.foodchainx.inventory_sale.model.Sale;

import java.util.List;

/**
 * Service interface for processing retail sales.
 */
public interface SaleService {

    /**
     * Creates a new sale, deducts stock from inventory,
     * and updates inventory status accordingly.
     */
    Sale createSale(SaleRequestDTO request);

    /** Retrieves all sale records. */
    List<Sale> getAllSales();

    /** Retrieves sales for a specific inventory item. */
    List<Sale> getSalesByInventoryId(java.util.UUID inventoryId);

    /** Retrieves all sales belonging to a specific retailer's inventory. */
    List<Sale> getSalesByRetailerId(java.util.UUID retailerId);
}
