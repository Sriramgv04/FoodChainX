package com.cts.foodchainx.inventory_sale.serviceImpl;

import com.cts.foodchainx.aspect.Auditable;
import com.cts.foodchainx.dto.sale.SaleRequestDTO;
import com.cts.foodchainx.enums.InventoryStatus;
import com.cts.foodchainx.enums.TraceStatus;
import com.cts.foodchainx.exception.InsufficientStockException;
import com.cts.foodchainx.exception.InventoryNotFoundException;
import com.cts.foodchainx.inventory_sale.client.ComplianceTraceClient;
import com.cts.foodchainx.inventory_sale.model.Inventory;
import com.cts.foodchainx.inventory_sale.model.Sale;
import com.cts.foodchainx.inventory_sale.repository.InventoryRepository;
import com.cts.foodchainx.inventory_sale.repository.SaleRepository;
import com.cts.foodchainx.inventory_sale.service.SaleService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

/**
 * Service implementation for Sales operations.
 */
@Service
@Slf4j
@RequiredArgsConstructor
public class SaleServiceImpl implements SaleService {

    private final SaleRepository saleRepository;
    private final InventoryRepository inventoryRepository;

    /** Client to update batch trace status in compliance-trace-service after a sale. */
    private final ComplianceTraceClient complianceTraceClient;

    @Transactional
    @Override
    @Auditable(action = "CREATE_SALE", resource = "SALE")
    public Sale createSale(SaleRequestDTO request) {

        Inventory inventory = inventoryRepository.findById(request.getInventoryId())
                .orElseThrow(() ->
                        new InventoryNotFoundException("Inventory not found"));

        if (inventory.getQuantity() < request.getQuantity()) {
            throw new InsufficientStockException("Not enough stock");
        }

        inventory.setQuantity(
                inventory.getQuantity() - request.getQuantity()
        );

        if (inventory.getQuantity() == 0) {
            inventory.setStatus(InventoryStatus.OUT_OF_STOCK);
        } else if (inventory.getQuantity() < 10) {
            inventory.setStatus(InventoryStatus.LOW_STOCK);
        }

        inventoryRepository.save(inventory);
        log.info("Inventory updated for Inventory ID: {} | Remaining quantity: {} | Status: {}",
                inventory.getInventoryId(), inventory.getQuantity(), inventory.getStatus());

        Sale sale = Sale.builder()
//                .saleId(UUID.randomUUID())
                .inventoryId(request.getInventoryId())
                .consumerId(request.getConsumerId())
                .quantity(request.getQuantity())
                .price(request.getPrice())
                .saleDate(LocalDateTime.now())
                .build();

        Sale saved = saleRepository.save(sale);
        log.info("Sale recorded: Sale ID: {} | Consumer ID: {} | Quantity: {}",
                saved.getSaleId(), saved.getConsumerId(), saved.getQuantity());

        // Notify compliance-trace-service to mark batch trace as SOLD
        // batchId is resolved from the inventory record already fetched above
        // Best-effort call: sale transaction must NOT roll back if trace service is unavailable
        try {
            complianceTraceClient.updateTraceStatus(inventory.getBatchId(), TraceStatus.SOLD.name(), inventory.getDistributorId(), inventory.getRetailerId(), request.getConsumerId());
            log.info("Trace status updated to SOLD for Batch ID: {}", inventory.getBatchId());
        } catch (Exception ex) {
            log.warn("Could not update trace status for Batch ID: {}. Reason: {}", inventory.getBatchId(), ex.getMessage());
        }

        return saved;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Sale> getAllSales() {
        log.debug("Fetching all sale records");
        return saleRepository.findAll();
    }

    @Override
    @Transactional(readOnly = true)
    public List<Sale> getSalesByInventoryId(UUID inventoryId) {
        log.debug("Fetching sales for Inventory ID: {}", inventoryId);
        return saleRepository.findByInventoryId(inventoryId);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Sale> getSalesByRetailerId(UUID retailerId) {
        log.debug("Fetching sales for Retailer ID: {}", retailerId);
        // Get all inventory IDs belonging to this retailer, then find their sales
        List<UUID> inventoryIds = inventoryRepository.findByRetailerId(retailerId)
                .stream()
                .map(inv -> inv.getInventoryId())
                .toList();
        if (inventoryIds.isEmpty()) {
            return List.of();
        }
        return saleRepository.findByInventoryIdIn(inventoryIds);
    }
}
