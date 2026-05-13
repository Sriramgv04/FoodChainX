package com.cts.foodchainx.logistics.controller;

import com.cts.foodchainx.dto.batch.BatchDetailResponseDto;
import com.cts.foodchainx.dto.logistics.*;
import com.cts.foodchainx.logistics.client.ProductionServiceClient;
import com.cts.foodchainx.logistics.dto.DeliveryResponseDTO;
import com.cts.foodchainx.logistics.dto.WarehouseDetailResponseDTO;
import com.cts.foodchainx.logistics.model.Delivery;
import com.cts.foodchainx.logistics.model.Shipment;
import com.cts.foodchainx.logistics.repository.DeliveryRepository;
import com.cts.foodchainx.logistics.repository.ShipmentRepository;
import com.cts.foodchainx.logistics.service.LogisticsService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * REST Controller for managing logistics and supply chain operations.
 * Refactored for Microservices using UUID for all primary and foreign identifiers.
 */
@RestController
@RequestMapping("/api/logistics")
@RequiredArgsConstructor
public class LogisticsController {

    private final LogisticsService logisticsService;
    private final ProductionServiceClient productionServiceClient;
    private final ShipmentRepository shipmentRepository;
    private final DeliveryRepository deliveryRepository;

    /**
     * Retrieves all quality-PASSED batches available for shipment.
     * Proxies to farm-production-service via Feign.
     */
    @GetMapping("/batches/available")
    @PreAuthorize("hasAnyAuthority('DISTRIBUTOR','ROLE_DISTRIBUTOR','ADMIN','ROLE_ADMIN')")
    public ResponseEntity<List<BatchDetailResponseDto>> getAvailableBatches() {
        return ResponseEntity.ok(productionServiceClient.getAvailableBatches());
    }

    /**
     * Initiates a new shipment for a specific production batch.
     * * @param request the shipment details including batch and distributor UUIDs
     * @return the created shipment details with HTTP 201 status
     */
    @PostMapping("/shipments")
    @PreAuthorize("hasAnyAuthority('DISTRIBUTOR','ROLE_DISTRIBUTOR','ADMIN','ROLE_ADMIN')")
    public ResponseEntity<ShipmentResponseDTO> createShipment(
            @Valid @RequestBody ShipmentRequestDTO request) {
        return new ResponseEntity<>(logisticsService.initiateShipment(request),
                HttpStatus.CREATED);
    }

    /**
     * Updates the operational status of an existing shipment (e.g., IN_TRANSIT to DELIVERED).
     * * @param id the unique UUID of the shipment
     * @param request the new status update (ShipmentStatus enum)
     * @return the updated shipment details
     */
    @PutMapping("/shipments/{id}/status")
    @PreAuthorize("hasAnyAuthority('DISTRIBUTOR','ROLE_DISTRIBUTOR','ADMIN','ROLE_ADMIN')")
    public ResponseEntity<ShipmentResponseDTO> updateStatus(
            @PathVariable UUID id,
            @Valid @RequestBody ShipmentStatusUpdateRequest request) {
        return ResponseEntity.ok(logisticsService.updateShipmentStatus(id, request));
    }

    /**
     * Registers a new warehouse facility in the logistics network.
     * * @param request details including location, capacity, and owner UUID
     * @return the created WarehouseResponseDTO with assigned UUID and AVAILABLE status
     */
    @PostMapping("/warehouses")
    @PreAuthorize("hasAnyAuthority('DISTRIBUTOR','ROLE_DISTRIBUTOR','ADMIN','ROLE_ADMIN')")
    public ResponseEntity<WarehouseDetailResponseDTO> createWarehouse(
            @Valid @RequestBody WarehouseRequestDTO request) {
        return new ResponseEntity<>(logisticsService.registerWarehouse(request),
                HttpStatus.CREATED);
    }

    /**
     * Retrieves all registered warehouses with live stock metrics
     * (currentStockLevel, utilizationPercent) in addition to identity and status.
     *
     * @return a list of WarehouseDetailResponseDTOs
     */
    @GetMapping("/warehouses")
    @PreAuthorize("hasAnyAuthority('DISTRIBUTOR','ROLE_DISTRIBUTOR','ADMIN','ROLE_ADMIN','REGULATOR','ROLE_REGULATOR')")
    public ResponseEntity<List<WarehouseDetailResponseDTO>> getWarehouses() {
        return ResponseEntity.ok(logisticsService.getAllWarehouses());
    }

    /**
     * Records a successful delivery at a retailer location.
     * * @param request delivery details including shipment, warehouse, and retailer UUIDs
     * @return success message with HTTP 201 status
     */
    @PostMapping("/deliveries")
    @PreAuthorize("hasAnyAuthority('DISTRIBUTOR','ROLE_DISTRIBUTOR','ADMIN','ROLE_ADMIN')")
    public ResponseEntity<String> logDelivery(
            @Valid @RequestBody DeliveryRequestDTO request) {
        logisticsService.recordDelivery(request);
        return new ResponseEntity<>("Delivery recorded successfully", HttpStatus.CREATED);
    }

    /**
     * Lists shipments. Optional ?distributorId= filters to a single distributor.
     */
    @GetMapping("/shipments")
    @PreAuthorize("hasAnyAuthority('DISTRIBUTOR','ROLE_DISTRIBUTOR','ADMIN','ROLE_ADMIN','REGULATOR','ROLE_REGULATOR')")
    public ResponseEntity<List<ShipmentResponseDTO>> listShipments(
            @RequestParam(value = "distributorId", required = false) UUID distributorId) {
        return ResponseEntity.ok(logisticsService.listShipments(distributorId));
    }

    /**
     * Lists deliveries. Optional ?retailerId= filters to a single retailer.
     */
    @GetMapping("/deliveries")
    @PreAuthorize("hasAnyAuthority('DISTRIBUTOR','ROLE_DISTRIBUTOR','ADMIN','ROLE_ADMIN','RETAILER','ROLE_RETAILER','REGULATOR','ROLE_REGULATOR')")
    public ResponseEntity<List<DeliveryResponseDTO>> listDeliveries(
            @RequestParam(value = "retailerId", required = false) UUID retailerId) {
        return ResponseEntity.ok(logisticsService.listDeliveries(retailerId));
    }

    @GetMapping("/shipments/alias/{alias}")
    public ResponseEntity<ShipmentResponseDTO> getShipmentByAlias(@PathVariable String alias) {

        UUID batchId = productionServiceClient.getBatchIdByAlias(alias);

        ShipmentResponseDTO shipment = logisticsService.getShipmentByBatchId(batchId);

        return ResponseEntity.ok(shipment);
    }


    @GetMapping("/track/{alias}")
    public ResponseEntity<Map<String, Object>> trackFullFlow(@PathVariable String alias) {

        UUID batchId = productionServiceClient.getBatchIdByAlias(alias);

        Shipment shipment = shipmentRepository.findByBatchId(batchId).orElse(null);

        Delivery delivery = null;

        if (shipment != null) {
            delivery = deliveryRepository.findByShipmentId(shipment.getShipmentId()).orElse(null);
        }

        return ResponseEntity.ok(Map.of(
                "trackingAlias", alias,
                "shipment", shipment,
                "delivery", delivery
        ));
    }
}