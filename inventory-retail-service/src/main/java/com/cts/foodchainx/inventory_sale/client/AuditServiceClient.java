package com.cts.foodchainx.inventory_sale.client;

import com.cts.foodchainx.config.SharedFeignConfig;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

import java.util.Map;

/**
 * Feign client for sending audit logs to the IAM service.
 * Called by InventoryAuditAspect after any @Auditable method succeeds.
 */
@FeignClient(name = "iam-service", contextId = "inventorySaleAuditClient", configuration = SharedFeignConfig.class, fallback = AuditServiceFallback.class)
public interface AuditServiceClient {

    @PostMapping("/api/internal/audit/log")
    void sendAuditLog(@RequestBody Map<String, String> logData);
}
