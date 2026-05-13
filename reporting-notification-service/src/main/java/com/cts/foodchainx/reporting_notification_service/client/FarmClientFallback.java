package com.cts.foodchainx.reporting_notification_service.client;

import org.springframework.stereotype.Component;
import java.util.HashMap;
import java.util.Map;

@Component
public class FarmClientFallback implements FarmClient {

    @Override
    public Map<String, Object> getProductionStats() {
        // This is your MOCK DATA for the interim/testing
        Map<String, Object> mockMetrics = new HashMap<>();
        mockMetrics.put("harvestQualityPassRate", "98.50%");
        mockMetrics.put("totalBatchesProduced", 150);
        mockMetrics.put("status", "MOCK_DATA_ACTIVE_OFFLINE_MODE");
        return mockMetrics;
    }
}