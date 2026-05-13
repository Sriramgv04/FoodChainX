package com.cts.foodchainx.dto.logistics;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;
import java.util.UUID;

/**
 * Request DTO for creating a new shipment record.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ShipmentRequestDTO {
    private UUID batchId;
    private String trackingAlias;
    private UUID distributorId; /** Destination warehouse for this shipment (stage 4 adds stock here on arrival). */
    private UUID warehouseId;
    private LocalDate departureDate;
    private LocalDate arrivalDate;
}