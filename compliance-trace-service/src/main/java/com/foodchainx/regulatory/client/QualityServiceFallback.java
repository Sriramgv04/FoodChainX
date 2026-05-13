package com.foodchainx.regulatory.client;

import java.util.UUID;

import org.springframework.stereotype.Component;

import com.cts.foodchainx.dto.quality.QualityResponseDto;

@Component
public class QualityServiceFallback implements QualityServiceClient {

    @Override
    public QualityResponseDto getLatestQualityCheck(UUID batchId) {
        // Return "Stub" data so the Regulatory service doesn't crash
        return new QualityResponseDto(
            UUID.randomUUID(), // Simulated Quality ID
            batchId,
            java.time.LocalDate.now(), 
            com.cts.foodchainx.enums.QualityStatus.PENDING, 
            "Quality Service not yet available - Status Placeholder"
        );
    }
}
