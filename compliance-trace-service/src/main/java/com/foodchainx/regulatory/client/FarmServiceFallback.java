package com.foodchainx.regulatory.client;

import com.cts.foodchainx.enums.CertificationStatus;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Component
@Slf4j
public class FarmServiceFallback implements FarmServiceClient {

    @Override
    public void updateFarmStatus(UUID farmId, CertificationStatus status) {
        String message = String.format(
            "Fallback triggered: Unable to update status for farm %s to %s. Farm Service is unavailable.",
            farmId, status
        );
        log.error(message);
        throw new IllegalStateException(message);
    }

    @Override
    public String getFarmNameById(UUID farmId) {
        log.error("Fallback triggered: Unable to fetch name for farm {}. Farm Service is down.", farmId);
        return "Green Valley Farm (Offline)";
    }

    @Override
    public String getCropTypeByBatchId(UUID batchId) {
        log.error("Fallback triggered: Unable to fetch crop type for batch {}. Farm Service is down.", batchId);
        return "Organic Tomatoes (Offline)";
    }

    // FIX: Added missing implementation for alias retrieval
    @Override
    public String getTrackingAliasByBatchId(UUID batchId) {
        log.error("Fallback triggered: Unable to fetch tracking alias for batch {}. Farm Service is down.", batchId);
        return "N/A";
    }

    // FIX: Added missing implementation for batch ID retrieval by alias
    @Override
    public UUID getBatchIdByAlias(String alias) {
        log.error("Fallback triggered: Unable to resolve batch ID for alias {}. Farm Service is down.", alias);
        // Returning null allows the calling service to handle the missing ID gracefully (e.g., throw a BatchNotFoundException)
        return null; 
    }
}