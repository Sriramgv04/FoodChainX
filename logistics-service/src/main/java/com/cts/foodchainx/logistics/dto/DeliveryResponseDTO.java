package com.cts.foodchainx.logistics.dto;

import java.time.LocalDate;
import java.util.UUID;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Response DTO for a completed delivery record (stage 5 hand-off).
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DeliveryResponseDTO {
    private UUID deliveryId;
    private UUID shipmentId;
    private UUID batchId;
    private String trackingAlias;
    private UUID retailerId;
    private LocalDate deliveryDate;
    private String status;
}
