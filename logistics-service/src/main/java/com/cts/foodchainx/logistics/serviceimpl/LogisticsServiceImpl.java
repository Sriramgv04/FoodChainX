package com.cts.foodchainx.logistics.serviceimpl;

import com.cts.foodchainx.aspect.Auditable;
import com.cts.foodchainx.logistics.client.ComplianceTraceClient;
import com.cts.foodchainx.logistics.client.ProductionServiceClient;
import com.cts.foodchainx.logistics.client.InventoryServiceClient;
import com.cts.foodchainx.logistics.model.*;
import com.cts.foodchainx.logistics.repository.*;
import com.cts.foodchainx.logistics.service.LogisticsService;
import com.cts.foodchainx.logistics.dto.WarehouseDetailResponseDTO;
import com.cts.foodchainx.logistics.dto.DeliveryResponseDTO;
import com.cts.foodchainx.dto.batch.*;
import com.cts.foodchainx.dto.logistics.*;
import com.cts.foodchainx.dto.inventory.InventoryRequestDTO;
import com.cts.foodchainx.enums.*;
import com.cts.foodchainx.exception.WarehouseCapacityException;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Implementation of the {@link LogisticsService} responsible for managing the supply chain flow.
 * <p>
 * This service handles warehouse registration, shipment initiation, stock management, 
 * and final delivery recording. It coordinates with the Production, Compliance, 
 * and Inventory microservices via Feign clients to ensure data consistency across the ecosystem.
 * </p>
 */
@Service
@Slf4j
@RequiredArgsConstructor
public class LogisticsServiceImpl implements LogisticsService {

    private final ShipmentRepository shipmentRepository;
    private final WarehouseRepository warehouseRepository;
    private final DeliveryRepository deliveryRepository;
    
    /** Client to interact with the Production Microservice for batch verification. */
    private final ProductionServiceClient productionServiceClient;
    
    /** Client to interact with the Compliance service for audit trail logging. */
    private final ComplianceTraceClient complianceTraceClient;
    
    /** Client to interact with the Inventory service to register retailer stock. */
    private final InventoryServiceClient inventoryServiceClient;

    /**
     * Registers a new warehouse facility for a distributor.
     *
     * @param request Data containing distributor ID, location, and total capacity.
     * @return A {@link WarehouseDetailResponseDTO} representing the saved warehouse
     *         (currentStockLevel=0, utilization=0 on creation).
     */
    @Override
    @Transactional
    public WarehouseDetailResponseDTO registerWarehouse(WarehouseRequestDTO request) {
        Warehouse warehouse = new Warehouse();
        warehouse.setDistributorId(request.getDistributorId());
        warehouse.setLocation(request.getLocation());
        warehouse.setCapacity(request.getCapacity() != null ? request.getCapacity().intValue() : 0);
        warehouse.setCurrentStockLevel(0.0);
        warehouse.setStatus(WarehouseStatus.AVAILABLE.name());

        return convertToWarehouseDetailDTO(warehouseRepository.save(warehouse));
    }

    /**
     * Initiates a new shipment for a production batch.
     * <p>
     * Validates that the batch exists and has passed quality checks before 
     * creating the shipment record and an initial compliance trace.
     * </p>
     *
     * @param request The shipment details including batch ID and destination distributor.
     * @return The created shipment details.
     * @throws EntityNotFoundException if the batch is missing or quality status is not "PASSED".
     */
    @Override
    @Transactional
    @Auditable(action = "INITIATE_SHIPMENT", resource = "LOGISTICS")
    public ShipmentResponseDTO initiateShipment(ShipmentRequestDTO request) {
        
        UUID batchId = request.getBatchId();
        
        if(batchId == null && request.getTrackingAlias() != null) {
            batchId = productionServiceClient.getBatchIdByAlias(request.getTrackingAlias());
            
        }

        if(batchId == null) {
            throw new EntityNotFoundException("Batch ID or tracking alias must be provided");
        }

        BatchDetailResponseDto batch = productionServiceClient.getBatchDetails(batchId);

        if (!"PASSED".equals(batch.getQualityStatus())) {
            throw new EntityNotFoundException("Batch is not compliant or not found.");
        }

        if (request.getWarehouseId() == null) {
            throw new EntityNotFoundException("Destination warehouse is required.");
        }

        // Verify the selected warehouse belongs to this distributor and has free capacity
        // for the incoming batch. Catching capacity issues at initiation time (rather than
        // on arrival) stops a shipment being dispatched toward a warehouse that can't hold it.
        Warehouse destination = warehouseRepository.findById(request.getWarehouseId())
                .orElseThrow(() -> new EntityNotFoundException("Warehouse not found"));

        if (!destination.getDistributorId().equals(request.getDistributorId())) {
            throw new EntityNotFoundException("Warehouse does not belong to this distributor");
        }

        double incomingQty = (batch.getQuantity() != null) ? batch.getQuantity() : 0.0;
        double currentStock = (destination.getCurrentStockLevel() != null) ? destination.getCurrentStockLevel() : 0.0;
        long capacity = destination.getCapacity() != null ? destination.getCapacity().longValue() : 0L;
        if (currentStock + incomingQty > capacity) {
            throw new WarehouseCapacityException(
                    "Selected warehouse does not have enough free capacity for this batch");
        }

        Shipment shipment = new Shipment();
        shipment.setBatchId(batchId);
        shipment.setDistributorId(request.getDistributorId());
        shipment.setWarehouseId(request.getWarehouseId());
        shipment.setDepartureDate(request.getDepartureDate());
        shipment.setArrivalDate(request.getArrivalDate());
        shipment.setStatus(ShipmentStatus.IN_TRANSIT.name());

        complianceTraceClient.updateTraceStatus(batchId, ShipmentStatus.IN_TRANSIT.name(), request.getDistributorId(), null, null);

        return convertToShipmentResponseDTO(shipmentRepository.save(shipment));
    }

    /**
     * Updates the status of an existing shipment and manages warehouse stock levels.
     * <p>
     * When a shipment is marked as {@code DELIVERED}, the batch quantity is 
     * automatically added to the destination warehouse's current stock level.
     * </p>
     *
     * @param id The UUID of the shipment to update.
     * @param request The new status update details.
     * @return The updated shipment record.
     * @throws WarehouseCapacityException if the incoming batch exceeds warehouse capacity.
     */
    @Override
    @Transactional
    @Auditable(action = "UPDATE_SHIPMENT_STATUS", resource = "LOGISTICS")
    public ShipmentResponseDTO updateShipmentStatus(UUID id, ShipmentStatusUpdateRequest request) {
        Shipment shipment = shipmentRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Shipment record not found"));

        shipment.setStatus(request.getStatus().name());

        if (request.getStatus() == ShipmentStatus.DELIVERED) {
            // Use the warehouse the shipment was dispatched to (set at Stage 3). For legacy
            // rows that pre-date the warehouseId column, fall back to the distributor's
            // first warehouse so old data doesn't break.
            Warehouse warehouse;
            if (shipment.getWarehouseId() != null) {
                warehouse = warehouseRepository.findById(shipment.getWarehouseId())
                        .orElseThrow(() -> new EntityNotFoundException("Destination warehouse not found"));
            } else {
                warehouse = warehouseRepository.findByDistributorId(shipment.getDistributorId())
                        .stream().findFirst()
                        .orElseThrow(() -> new EntityNotFoundException("No warehouse found for distributor"));
            }

            BatchDetailResponseDto batch = productionServiceClient.getBatchDetails(shipment.getBatchId());
            
            double incomingQty = (batch != null && batch.getQuantity() != null) ? batch.getQuantity() : 0.0;
            double currentStock = (warehouse.getCurrentStockLevel() != null) ? warehouse.getCurrentStockLevel() : 0.0;
            double updatedStock = currentStock + incomingQty;
            
            if (updatedStock > warehouse.getCapacity().doubleValue()) {
                throw new WarehouseCapacityException("Warehouse capacity exceeded");
            }

            warehouse.setCurrentStockLevel(updatedStock);
            warehouse.setStatus(updatedStock >= warehouse.getCapacity() ? "FULL" : "AVAILABLE");
            warehouseRepository.save(warehouse);

            complianceTraceClient.updateTraceStatus(shipment.getBatchId(), "ARRIVED_AT_WAREHOUSE", shipment.getDistributorId(), null, null);
        }
        
        return convertToShipmentResponseDTO(shipmentRepository.save(shipment));
    }

    /**
     * Records the final delivery of goods from a warehouse to a retailer.
     * <p>
     * This process releases warehouse capacity, marks the shipment as delivered, 
     * creates a local delivery log, and notifies the Inventory microservice 
     * to update retailer-side stock.
     * </p>
     *
     * @param request Details of the warehouse, shipment, and destination retailer.
     */
    @Override
    @Transactional
    @Auditable(action = "RECORD_DELIVERY", resource = "LOGISTICS")
    public void recordDelivery(DeliveryRequestDTO request) {
        Shipment shipment = shipmentRepository.findById(request.getShipmentId())
                .orElseThrow(() -> new EntityNotFoundException("Shipment not found"));

        // If the shipment has a warehouseId recorded (new flow), trust that. Otherwise
        // fall back to the warehouseId supplied in the delivery request (legacy).
        UUID whId = shipment.getWarehouseId() != null ? shipment.getWarehouseId() : request.getWarehouseId();
        if (whId == null) {
            throw new EntityNotFoundException("No warehouse associated with this shipment");
        }
        Warehouse warehouse = warehouseRepository.findById(whId)
                .orElseThrow(() -> new EntityNotFoundException("Warehouse not found"));

        // Fetch batch details once; used for both stock decrement and inventory forwarding.
        BatchDetailResponseDto batch = productionServiceClient.getBatchDetails(shipment.getBatchId());
        double outgoingQty = (batch != null && batch.getQuantity() != null) ? batch.getQuantity() : 0.0;

        // Decrement current stock — goods are leaving the warehouse for the retailer.
        // Floor at 0 in case of accounting drift.
        double currentStock = warehouse.getCurrentStockLevel() != null ? warehouse.getCurrentStockLevel() : 0.0;
        double updatedStock = Math.max(0.0, currentStock - outgoingQty);
        warehouse.setCurrentStockLevel(updatedStock);

        // Recompute operational status now that stock has changed.
        long capacity = warehouse.getCapacity() != null ? warehouse.getCapacity().longValue() : 0L;
        warehouse.setStatus(updatedStock >= capacity && capacity > 0
                ? WarehouseStatus.FULL.name()
                : WarehouseStatus.AVAILABLE.name());
        warehouseRepository.save(warehouse);

        shipment.setStatus(ShipmentStatus.DELIVERED.name());
        shipmentRepository.save(shipment);

        Delivery delivery = new Delivery();
        delivery.setShipmentId(shipment.getShipmentId());
        delivery.setRetailerId(request.getRetailerId());
        delivery.setDate(request.getDeliveryDate());
        delivery.setStatus("COMPLETED");
        deliveryRepository.save(delivery);

        InventoryRequestDTO invReq = new InventoryRequestDTO();
        invReq.setBatchId(shipment.getBatchId());
        invReq.setRetailerId(request.getRetailerId());
        invReq.setQuantity((long) outgoingQty);

        inventoryServiceClient.addInventory(invReq);

        complianceTraceClient.updateTraceStatus(shipment.getBatchId(), "ON_SHELF_AT_STORE", shipment.getDistributorId(), request.getRetailerId(), null);
    }

    /**
     * Retrieves a list of all registered warehouses.
     *
     * @return List of {@link WarehouseResponseDTO} summaries.
     */
    @Override
    public List<WarehouseDetailResponseDTO> getAllWarehouses() {
        return warehouseRepository.findAll().stream()
                .map(this::convertToWarehouseDetailDTO)
                .toList();
    }

    @Override
    public List<ShipmentResponseDTO> listShipments(UUID distributorId) {
        List<Shipment> shipments = (distributorId != null)
                ? shipmentRepository.findByDistributorId(distributorId)
                : shipmentRepository.findAll();
        return shipments.stream().map(this::convertToShipmentResponseDTO).toList();
    }

    @Override
    public List<DeliveryResponseDTO> listDeliveries(UUID retailerId) {
        List<Delivery> deliveries = (retailerId != null)
                ? deliveryRepository.findByRetailerId(retailerId)
                : deliveryRepository.findAll();
        return deliveries.stream().map(d -> {
            Shipment shipment = shipmentRepository.findById(d.getShipmentId())
                    .orElseThrow(() -> new EntityNotFoundException("Shipment not found for delivery record"));

            String alias = "N/A";
        try {
            Map<String, String> response = productionServiceClient.getAliasByBatchId(shipment.getBatchId());
            if (response != null && response.containsKey("trackingAlias")) {
                alias = response.get("trackingAlias");
            }
            log.info("Resolved Alias for Batch {}: {}", shipment.getBatchId(), alias);
        } catch (Exception e) {
            log.error("Error resolving alias: {}", e.getMessage());
        }

        return DeliveryResponseDTO.builder()
                .deliveryId(d.getDeliveryId())
                .shipmentId(d.getShipmentId())
                .batchId(shipment.getBatchId())
                .trackingAlias(alias != null ? alias : "No Alias")
                .retailerId(d.getRetailerId())
                .deliveryDate(d.getDate())
                .status(d.getStatus())
                .build();
        }).toList();
    }

    /**
     * Maps a Warehouse entity to the detail response DTO, including live stock metrics.
     * Utilization is clamped to [0, 100] and derived from currentStockLevel / capacity.
     */
    private WarehouseDetailResponseDTO convertToWarehouseDetailDTO(Warehouse w) {
        long capacity = w.getCapacity() != null ? w.getCapacity().longValue() : 0L;
        double currentStock = w.getCurrentStockLevel() != null ? w.getCurrentStockLevel() : 0.0;
        double utilization = capacity > 0 ? Math.min(100.0, (currentStock / capacity) * 100.0) : 0.0;

        return WarehouseDetailResponseDTO.builder()
                .warehouseId(w.getWarehouseId())
                .location(w.getLocation())
                .capacity(capacity)
                .currentStockLevel(currentStock)
                .utilizationPercent(Math.round(utilization * 10.0) / 10.0) // 1 decimal place
                .status(WarehouseStatus.valueOf(w.getStatus()))
                .build();
    }

    /**
     * Maps a Shipment entity to its response DTO.
     */
    private ShipmentResponseDTO convertToShipmentResponseDTO(Shipment s) {
        String alias = "N/A";
        try {
            // Updated to handle the Map return type
            Map<String, String> response = productionServiceClient.getAliasByBatchId(s.getBatchId());
            if (response != null && response.containsKey("trackingAlias")) {
                alias = response.get("trackingAlias");
            }
        } catch (Exception e) {
            log.error("Could not resolve alias for shipment {}: {}", s.getShipmentId(), e.getMessage());
        }

        return ShipmentResponseDTO.builder()
                .shipmentId(s.getShipmentId())
                .batchId(s.getBatchId())
                .trackingAlias(alias)
                .distributorId(s.getDistributorId())
                .warehouseId(s.getWarehouseId())
                .status(ShipmentStatus.valueOf(s.getStatus()))
                .departureDate(s.getDepartureDate())
                .arrivalDate(s.getArrivalDate())
                .build();
    }

    @Override
    public ShipmentResponseDTO getShipmentByBatchId(UUID batchId) {

        Shipment shipment = shipmentRepository.findByBatchId(batchId)
                .orElseThrow(() -> new EntityNotFoundException("Shipment not found"));

        return convertToShipmentResponseDTO(shipment);
    }
}