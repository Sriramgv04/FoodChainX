package com.cts.foodchainx.inventory_sale.model;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Entity representing sale transaction.
 * Captures consumer purchase and stock deduction.
 */
@Entity
@Table(name = "SALE")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Sale {

    /**
     * Unique identifier for sale.
     */
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "sale_id", updatable = false, nullable = false)
    private UUID saleId;

    /**
     * Inventory reference.
     */
    @Column(name = "inventory_id", nullable = false)
    private UUID inventoryId;

    /**
     * Consumer who purchased.
     */
    @Column(name = "consumer_id", nullable = false)
    private UUID consumerId;

    /**
     * Quantity sold.
     */
    @Column(nullable = false)
    private Long quantity;

    /**
     * Price per unit / total price.
     */
    @Column(nullable = false)
    private Double price;

    /**
     * Sale timestamp.
     */
    @Column(name = "sale_date", nullable = false)
    private LocalDateTime saleDate;
}