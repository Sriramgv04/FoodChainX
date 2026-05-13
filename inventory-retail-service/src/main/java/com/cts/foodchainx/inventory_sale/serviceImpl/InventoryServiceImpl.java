package com.cts.foodchainx.inventory_sale.serviceImpl;

import com.cts.foodchainx.aspect.Auditable;
import com.cts.foodchainx.dto.inventory.InventoryRequestDTO;
import com.cts.foodchainx.enums.InventoryStatus;
import com.cts.foodchainx.exception.InventoryNotFoundException;
import com.cts.foodchainx.inventory_sale.model.Inventory;
import com.cts.foodchainx.inventory_sale.repository.InventoryRepository;
import com.cts.foodchainx.inventory_sale.service.InventoryService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

/**
 * Implementation of InventoryService.
 */
@Service
@Slf4j
@RequiredArgsConstructor
public class InventoryServiceImpl implements InventoryService {

    private final InventoryRepository inventoryRepository;

    @Override
    @Auditable(action = "CREATE_INVENTORY", resource = "INVENTORY")
    public Inventory createInventory(InventoryRequestDTO request) {

        // Determine status based on quantity — same threshold as SaleServiceImpl
        InventoryStatus status;
        if (request.getQuantity() == 0) {
            status = InventoryStatus.OUT_OF_STOCK;
        } else if (request.getQuantity() < 10) {
            status = InventoryStatus.LOW_STOCK;
        } else {
            status = InventoryStatus.AVAILABLE;
        }

        Inventory inventory = Inventory.builder()
                .batchId(request.getBatchId())
                .retailerId(request.getRetailerId())
                .distributorId(request.getDistributorId())
                .quantity(request.getQuantity())
                .status(status)
                .createdDate(LocalDateTime.now())
                .build();

        Inventory saved = inventoryRepository.save(inventory);
        log.info("Inventory created for Batch ID: {} by Retailer ID: {}", saved.getBatchId(), saved.getRetailerId());
        return saved;
    }

    @Override
    @Transactional(readOnly = true)
    public Inventory getInventory(UUID id) {
        log.debug("Fetching inventory by ID: {}", id);
        return inventoryRepository.findById(id)
                .orElseThrow(() -> new InventoryNotFoundException("Inventory not found"));
    }

    @Override
    @Transactional(readOnly = true)
    public List<Inventory> getAllInventory() {
        log.debug("Fetching all inventory records");
        return inventoryRepository.findAll();
    }

    @Override
    @Transactional(readOnly = true)
    public List<Inventory> getInventoryByRetailer(UUID retailerId) {
        log.debug("Fetching inventory for Retailer ID: {}", retailerId);
        return inventoryRepository.findByRetailerId(retailerId);
    }
}
