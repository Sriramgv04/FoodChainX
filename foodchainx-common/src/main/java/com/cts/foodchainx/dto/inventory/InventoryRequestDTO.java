package com.cts.foodchainx.dto.inventory;

import java.util.UUID;

import lombok.Data;

/**
 * Data Transfer Object (DTO) for creating or updating inventory records.
 * <p>
 * This class captures the minimum required information from the client
 * to register inventory at a retail location. It excludes system-generated
 * fields like {@code status} and {@code dateAdded}.
 * </p>
 */
@Data
public class InventoryRequestDTO {

    private UUID distributorId;

    /**
     * The unique identifier of the retailer receiving the stock.
     */
    private UUID retailerId;

    /**
     * The unique identifier of the production batch being added to inventory.
     */
    private UUID batchId;

    /**
     * The number of units being added to the retailer's stock.
     */
    private Long quantity;
}