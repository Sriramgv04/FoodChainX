package com.cts.foodchainx.inventory_sale.client;

import com.cts.foodchainx.dto.logistics.ShipmentResponseDTO;
import com.cts.foodchainx.dto.logistics.WarehouseResponseDTO;
import com.cts.foodchainx.enums.ShipmentStatus;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.Collections;
import java.util.List;
import java.util.UUID;

/**
 * Fallback implementation for LogisticsServiceClient.
 * Returns safe stub data so the inventory-retail-service does not crash
 * if the logistics-service (distributor) is temporarily unavailable.
 */
@Component
@Slf4j
public class LogisticsServiceFallback implements LogisticsServiceClient {

    @Override
    public List<WarehouseResponseDTO> getWarehouses() {
        // Return empty list so the Inventory service doesn't crash
        log.warn("Fallback: Logistics Service is unavailable. Could not retrieve warehouse list.");
        return Collections.emptyList();
    }

    @Override
    public ShipmentResponseDTO getShipment(UUID shipmentId) {
        // Return stub shipment data so the Inventory service doesn't crash
        log.warn("Fallback: Logistics Service is unavailable. Could not retrieve Shipment ID: {}", shipmentId);
        return ShipmentResponseDTO.builder()
                .shipmentId(shipmentId)
                .status(ShipmentStatus.IN_TRANSIT)
                .build();
    }
}
