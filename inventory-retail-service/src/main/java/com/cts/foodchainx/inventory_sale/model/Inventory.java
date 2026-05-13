package com.cts.foodchainx.inventory_sale.model;
import com.cts.foodchainx.enums.InventoryStatus;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Entity representing retailer inventory.
 * Stores stock details for each batch at retailer level.
 */
@Entity
@Table(name = "INVENTORY")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Inventory {

    /**
     * Unique identifier for inventory.
     */
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "inventory_id", updatable = false, nullable = false)
    private UUID inventoryId;

    /**
     * Batch reference from production service.
     */
    @Column(name = "batch_id", nullable = false)
    private UUID batchId;

    private UUID distributorId;

    /**
     * Retailer owning this inventory.
     */
    @Column(name = "retailer_id", nullable = false)
    private UUID retailerId;

    /**
     * Available stock quantity.
     */
    @Column(nullable = false)
    private Long quantity;

    /**
     * Inventory status (AVAILABLE / LOW_STOCK / OUT_OF_STOCK)
     */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private InventoryStatus status;

    /**
     * Timestamp when inventory created.
     */
    @Column(name = "created_date", nullable = false)
    private LocalDateTime createdDate;
}
