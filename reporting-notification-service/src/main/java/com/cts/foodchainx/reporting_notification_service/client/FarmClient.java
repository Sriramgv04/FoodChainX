package com.cts.foodchainx.reporting_notification_service.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import java.util.Map;

@FeignClient(name = "FARM-PRODUCTION-SERVICE", fallback = FarmClientFallback.class)
public interface FarmClient {
    @GetMapping("/api/farm/stats")
    Map<String, Object> getProductionStats();
}