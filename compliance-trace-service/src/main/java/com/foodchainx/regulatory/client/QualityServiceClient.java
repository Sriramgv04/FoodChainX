package com.foodchainx.regulatory.client;

import java.util.UUID;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import com.cts.foodchainx.config.SharedFeignConfig;
import com.cts.foodchainx.dto.quality.QualityResponseDto;

@FeignClient(
    name = "FARM-PRODUCTION-SERVICE",
    contextId = "qualityServiceRegulatoryClient", 
    fallback = QualityServiceFallback.class,
    configuration = SharedFeignConfig.class
)
public interface QualityServiceClient {

    @GetMapping("/api/farm/quality-checks/latest/{batchId}")
    QualityResponseDto getLatestQualityCheck(@PathVariable("batchId") UUID batchId);
}
