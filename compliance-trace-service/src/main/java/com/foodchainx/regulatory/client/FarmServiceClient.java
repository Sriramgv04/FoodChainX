package com.foodchainx.regulatory.client;

import com.cts.foodchainx.config.SharedFeignConfig;
import com.cts.foodchainx.enums.CertificationStatus;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.UUID;

@FeignClient(
    name = "FARM-PRODUCTION-SERVICE",
    contextId = "farmServiceRegulatoryClient",
    fallback = FarmServiceFallback.class,
    configuration = SharedFeignConfig.class
)
public interface FarmServiceClient {

    @PutMapping("/api/farm/internal/{farmId}/status")
    void updateFarmStatus(
        @PathVariable("farmId") UUID farmId, 
        @RequestParam("status") CertificationStatus status
    );

    @GetMapping("/api/farm/internal/{farmId}/name")
    String getFarmNameById(@PathVariable("farmId") UUID farmId);

    @GetMapping("/api/farm/production/internal/batch/{batchId}/crop-type")
    String getCropTypeByBatchId(@PathVariable("batchId") UUID batchId);

    @GetMapping("/api/farm/production/internal/batch/{batchId}/alias")
    String getTrackingAliasByBatchId(@PathVariable("batchId") UUID batchId);

    // ADD THIS (Needed for resolveIdentifierToUuid):
    @GetMapping("/api/farm/production/internal/alias/{alias}/id")
    UUID getBatchIdByAlias(@PathVariable("alias") String alias);
}