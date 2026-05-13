package com.cts.foodchainx.reporting_notification_service.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import java.util.Map;

@FeignClient(name = "logistics-service")
public interface LogisticsClient {
    @GetMapping("/api/logistics/stats")
    Map<String, Object> getLogisticsStats();
}