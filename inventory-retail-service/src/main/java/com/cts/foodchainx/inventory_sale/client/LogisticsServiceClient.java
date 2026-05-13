package com.cts.foodchainx.inventory_sale.client;

import com.cts.foodchainx.dto.logistics.ShipmentResponseDTO;
import com.cts.foodchainx.dto.logistics.WarehouseResponseDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.List;
import java.util.UUID;

/**
 * Feign client for communicating with the logistics-service (Distributor role).
 * Allows inventory-retail-service to query shipment and warehouse data
 * managed by the distributor in the supply chain.
 */
@FeignClient(
        name = "logistics-service",
        fallback = LogisticsServiceFallback.class
)
public interface LogisticsServiceClient {

    /**
     * Retrieves all registered warehouses and their current operational status.
     * Used to check distributor warehouse availability before processing inventory.
     */
    @GetMapping("/api/logistics/warehouses")
    List<WarehouseResponseDTO> getWarehouses();

    /**
     * Retrieves shipment details by shipment ID.
     * Used to verify delivery status before allowing inventory updates or sales.
     */
    @GetMapping("/api/logistics/shipments/{shipmentId}")
    ShipmentResponseDTO getShipment(@PathVariable("shipmentId") UUID shipmentId);
}
