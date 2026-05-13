package com.cts.foodchainx.dto.logistics;

import lombok.Data;
import java.time.LocalDate;
import java.util.UUID;

/**
 * Data Transfer Object representing a request to record a final delivery to a retailer.
 * This object is used to capture the transaction between the distributor/warehouse and the retail store.
 */
@Data
public class DeliveryRequestDTO {
    /** The unique ID of the shipment being delivered */
    private UUID shipmentId;
    
    /** The ID of the warehouse the shipment is departing from */
    private UUID warehouseId;
    
    /** The ID of the retailer receiving the goods */
    private UUID retailerId;
    
    /** The date the delivery was completed */
    private LocalDate deliveryDate;
}