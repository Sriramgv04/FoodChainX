package com.foodchainx.regulatory.client;

import java.util.Map;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

import com.cts.foodchainx.config.SharedFeignConfig;

@FeignClient(name = "iam-service", 
    contextId = "regulatoryAuditClient",
    configuration = SharedFeignConfig.class)
public interface AuditServiceClient {
    
    @PostMapping("/api/internal/audit/log")
    void sendAuditLog(@RequestBody Map<String, String> logData);
}
