package com.cts.foodchainx.logistics.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;
import java.util.UUID;

/**
 * Entity representing the final delivery of a shipment to a retailer.
 * Acts as the concluding record in the logistics phase of the supply chain.
 */
@Entity
@Table(name = "DELIVERY")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Delivery {

    /**
     * Unique identifier for the delivery record.
     */
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "DeliveryID")
    private UUID deliveryId;

    /**
     * Reference to the shipment associated with this delivery.
     */
    @Column(name = "ShipmentID", nullable = false)
    private UUID shipmentId;

    /**
     * Reference to the retailer receiving the products.
     */
    @Column(name = "RetailerID", nullable = false)
    private UUID retailerId;

    /**
     * The date the delivery was completed.
     */
    @Column(name = "DeliveryDate", nullable = false)
    private LocalDate date;

    /**
     * Status of the final delivery (e.g., COMPLETED, REJECTED).
     */
    @Column(name = "Status", length = 50)
    private String status;
}