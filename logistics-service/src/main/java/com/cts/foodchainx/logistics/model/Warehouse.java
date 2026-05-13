package com.cts.foodchainx.logistics.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.UUID;

/**
 * Entity representing a warehouse facility used for storing production batches.
 * Manages storage capacity and availability for distributors.
 */
@Entity
@Table(name = "WAREHOUSE")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Warehouse {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "WarehouseID")
    private UUID warehouseId;

    @Column(name = "DistributorID", nullable = false)
    private UUID distributorId;

    @Column(name = "Location", nullable = false)
    private String location;

    @Column(name = "Capacity", nullable = false)
    private Integer capacity;

    /**
     * Track current stock to prevent exceeding capacity.
     */
    @Column(name = "CurrentStockLevel")
    private Double currentStockLevel = 0.0; // Initialize with 0.0 to avoid NullPointerExceptions

    @Column(name = "Status", length = 50, nullable = false)
    private String status;
}