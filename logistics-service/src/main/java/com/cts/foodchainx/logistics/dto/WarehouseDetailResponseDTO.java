package com.cts.foodchainx.logistics.dto;

import java.util.UUID;

import com.cts.foodchainx.enums.WarehouseStatus;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Extended warehouse response that exposes live storage metrics
 * (currentStockLevel, utilizationPercent) alongside the base fields.
 *
 * <p>This DTO is defined locally in logistics-service so that the
 * list-warehouses endpoint can return stock information without
 * modifying the shared WarehouseResponseDTO in foodchainx-common.
 * Downstream Feign consumers that deserialize into the shared DTO
 * simply ignore the extra fields (Jackson default behavior).</p>
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WarehouseDetailResponseDTO {

    /** Unique identifier of the warehouse record. */
    private UUID warehouseId;

    /** Geographic location or physical address of the facility. */
    private String location;

    /** Maximum storage capacity (units) of the facility. */
    private Long capacity;

    /** How many units are currently stored — rises on arrivals, falls on deliveries. */
    private Double currentStockLevel;

    /** Utilization as a percentage (0-100). Convenience field for UI. */
    private Double utilizationPercent;

    /** Current status (AVAILABLE, FULL, MAINTENANCE). */
    private WarehouseStatus status;
}
