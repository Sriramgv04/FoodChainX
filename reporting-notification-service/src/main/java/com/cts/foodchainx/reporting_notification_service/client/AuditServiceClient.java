package com.cts.foodchainx.reporting_notification_service.client;

// Correct the import based on the SharedFeignConfig package you just shared
import com.cts.foodchainx.config.SharedFeignConfig; 
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

import java.util.Map;

/**
 * Feign client for the IAM/Audit service.
 * It uses the SharedFeignConfig to automatically propagate X-User-Email, 
 * X-User-Roles, and X-Correlation-ID to the IAM service.
 */
@FeignClient(name = "iam-service", configuration = SharedFeignConfig.class)
public interface AuditServiceClient {

    @PostMapping("/api/audit/logs")
    void sendAuditLog(@RequestBody Map<String, String> logData);
}