package com.cts.foodchainx.dto.logistics;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;
import java.util.UUID;

import com.cts.foodchainx.enums.ShipmentStatus;

/**
 * Response DTO containing shipment details for the client.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ShipmentResponseDTO {
    private UUID shipmentId;
    private UUID batchId;
    private String trackingAlias;
    private UUID distributorId;
    private UUID warehouseId;
    private ShipmentStatus status;
    private LocalDate departureDate;
    private LocalDate arrivalDate;
}