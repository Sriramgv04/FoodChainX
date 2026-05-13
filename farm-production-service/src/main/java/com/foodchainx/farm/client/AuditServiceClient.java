package com.foodchainx.farm.client;

import java.util.Map;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import com.cts.foodchainx.config.SharedFeignConfig;

@FeignClient(
    name = "iam-service", 
    contextId = "farmAuditClient", // Unique ID for this client
    configuration = SharedFeignConfig.class,
    fallback = AuditServiceFallback.class
)
public interface AuditServiceClient {
    
    @PostMapping("/api/internal/audit/log")
    void sendAuditLog(@RequestBody Map<String, String> logData);
}