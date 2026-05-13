package com.cts.foodchainx.logistics.client;

import com.cts.foodchainx.dto.inventory.InventoryRequestDTO;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

/**
 * Fallback implementation for the {@link InventoryServiceClient}.
 * <p>
 * This component is triggered by the Feign circuit breaker mechanism when the 
 * Inventory Microservice is unreachable or returns a timeout/error. It ensures 
 * that the {@code recordDelivery} flow in the Logistics service can complete 
 * gracefully even if the retailer-side stock registration fails.
 * </p>
 */
@Component
@Slf4j
public class InventoryServiceClientFallback implements InventoryServiceClient {

    /**
     * Handles failed inventory registration attempts due to service unavailability.
     * <p>
     * Logs the failure details including the {@code batchId} and {@code retailerId} 
     * to ensure the lost transaction can be audited or manually reconciled. 
     * In a production environment, this method could be extended to persist the 
     * request in a dead-letter queue or a retry table for asynchronous processing.
     * </p>
     *
     * @param inventoryRequest The original request containing the batch and retailer 
     * information that failed to sync.
     */
    @Override
    public void addInventory(InventoryRequestDTO inventoryRequest) {
        log.error("Fallback: Inventory Service is unavailable. Failed to record Batch ID: {} for Retailer ID: {}", 
                  inventoryRequest.getBatchId(), 
                  inventoryRequest.getRetailerId());
        
        // Note: Consider implementing a persistence-based retry mechanism here
        // to handle eventual consistency when the service recovers.
    }
}