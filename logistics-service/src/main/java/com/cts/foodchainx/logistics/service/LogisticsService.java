package com.cts.foodchainx.logistics.service;

import com.cts.foodchainx.dto.logistics.*;
import com.cts.foodchainx.logistics.dto.WarehouseDetailResponseDTO;
import java.util.List;
import java.util.UUID;

/**
 * Service interface for managing logistics and distribution workflows.
 * Handles shipment initiation, status tracking, and warehouse management using UUIDs.
 */
public interface LogisticsService {

    /**
     * Initiates a new shipment for a production batch.
     * Validates quality compliance via Feign client before proceeding.
     * * @param request the shipment details including batch and distributor UUIDs
     * @return the created shipment response details
     */
    ShipmentResponseDTO initiateShipment(ShipmentRequestDTO request);

    /**
     * Updates the operational status of an existing shipment.
     * * @param id the unique UUID of the shipment
     * @param request the new status update details
     * @return the updated shipment details
     */
    ShipmentResponseDTO updateShipmentStatus(UUID id, ShipmentStatusUpdateRequest request);

    /**
     * Registers a new warehouse facility in the logistics network.
     *
     * @param request details including location, capacity, and owner UUID
     * @return the created warehouse details including stock metrics
     */
    WarehouseDetailResponseDTO registerWarehouse(WarehouseRequestDTO request);

    /**
     * Retrieves a list of all registered warehouses with live stock metrics
     * (currentStockLevel, utilizationPercent) in addition to the base fields.
     *
     * @return list of detailed warehouse responses
     */
    List<WarehouseDetailResponseDTO> getAllWarehouses();

    /**
     * Records the final delivery of a shipment to a retailer or warehouse.
     * * @param request delivery details including shipment and retailer UUIDs
     */
    void recordDelivery(DeliveryRequestDTO request);

    /**
     * Lists shipments. If distributorId is supplied, filters to that distributor.
     */
    List<ShipmentResponseDTO> listShipments(UUID distributorId);

    /**
     * Lists deliveries. If retailerId is supplied, filters to that retailer.
     */
    List<com.cts.foodchainx.logistics.dto.DeliveryResponseDTO> listDeliveries(UUID retailerId);

    ShipmentResponseDTO getShipmentByBatchId(UUID batchId);
}