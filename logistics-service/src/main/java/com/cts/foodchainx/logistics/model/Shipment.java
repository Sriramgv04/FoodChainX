package com.cts.foodchainx.logistics.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;
import java.util.UUID;

/**
 * Entity representing a shipment within the FoodChainX supply chain.
 * Tracks the movement of a specific production batch from the farm to the distributor.
 */
@Entity
@Table(name = "SHIPMENT")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Shipment {

    /**
     * Unique identifier for the shipment.
     */
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "ShipmentID")
    private UUID shipmentId;

    /**
     * Reference to the production batch being shipped.
     * Links to the Production Microservice.
     */
    @Column(name = "BatchID", nullable = false)
    private UUID batchId;

    /**
     * Reference to the distributor responsible for the shipment.
     * Links to the Identity/User Microservice.
     */
    @Column(name = "DistributorID", nullable = false)
    private UUID distributorId;

    /**
     * Destination warehouse chosen by the distributor when the shipment was initiated.
     * Stage 4 (arrival) and Stage 5 (dispatch to retailer) operate on this warehouse.
     * Nullable so historical rows created before this field was added remain loadable.
     */
    @Column(name = "WarehouseID")
    private UUID warehouseId;

    /**
     * The date the shipment departed from the origin.
     */
    @Column(name = "DepartureDate", nullable = false)
    private LocalDate departureDate;

    /**
     * The expected or actual date of arrival at the destination.
     */
    @Column(name = "ArrivalDate")
    private LocalDate arrivalDate;

    /**
     * Current status of the shipment (e.g., PENDING, IN_TRANSIT, DELIVERED).
     */
    @Column(name = "Status", length = 50)
    private String status;
}