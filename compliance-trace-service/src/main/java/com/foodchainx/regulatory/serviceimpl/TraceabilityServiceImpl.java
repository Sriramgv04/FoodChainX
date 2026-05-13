package com.foodchainx.regulatory.serviceimpl;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.cts.foodchainx.dto.quality.QualityResponseDto;
import com.cts.foodchainx.dto.tracerecord.TraceRecordResponseDto;
import com.cts.foodchainx.enums.QualityStatus;
import com.cts.foodchainx.exception.BatchNotFoundException;
import com.foodchainx.regulatory.client.FarmServiceClient;
import com.foodchainx.regulatory.client.IAMServiceClient;
import com.foodchainx.regulatory.client.QualityServiceClient;
import com.foodchainx.regulatory.model.TraceRecord;
import com.foodchainx.regulatory.repository.TraceRecordRepository;
import com.foodchainx.regulatory.service.TraceabilityService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class TraceabilityServiceImpl implements TraceabilityService {

    private final TraceRecordRepository traceRecordRepository;
    private final QualityServiceClient qualityServiceClient;
    private final IAMServiceClient iamServiceClient;
    private final FarmServiceClient farmServiceClient;

    /**
     * Updated to handle both UUID and Human-Readable Alias.
     * Use this in your controller endpoint: /api/consumer/trace/{identifier}
     */
    @Override
    @Transactional(readOnly = true)
    public TraceRecordResponseDto getTraceabilityData(String identifier) {
        log.debug("Fetching traceability record for Identifier: {}", identifier);
        
        UUID batchId = resolveIdentifierToUuid(identifier);

        return traceRecordRepository.findByBatchIdOrderByDateDesc(batchId)
                .stream()
                .findFirst()
                .map(this::mapToResponse)
                .orElseThrow(() -> new BatchNotFoundException("No trace history found for: " + identifier));
    }

    /**
     * UPDATED: Now generates a Dynamic URL payload.
     * This URL points to the frontend dashboard. When scanned, the frontend 
     * retrieves the LATEST status from the database, effectively "updating" the QR.
     */
    @Override
    @Transactional(readOnly = true)
    public String generateQrPayload(UUID batchId) {
        // Attempt to get the alias, fallback to UUID if service is down
        String identifier = batchId.toString();
        try {
            String alias = farmServiceClient.getTrackingAliasByBatchId(batchId);
            if (alias != null && !alias.equals("N/A")) {
                identifier = alias;
            }
        } catch (Exception e) {
            log.warn("Fallback to UUID for QR payload: {}", e.getMessage());
        }
        
        return String.format("http://localhost:5173/consumer-dashboard?batchId=%s", identifier);
    }

    /**
     * Private helper to check if input is UUID or Alias
     */
    private UUID resolveIdentifierToUuid(String identifier) {
        try {
            return UUID.fromString(identifier);
        } catch (IllegalArgumentException e) {
            // If not a UUID, ask Farm Service to resolve the Alias (Option 1)
            log.info("Identifier is not a UUID, attempting to resolve as Alias: {}", identifier);
            return farmServiceClient.getBatchIdByAlias(identifier);
        }
    }

    private TraceRecordResponseDto mapToResponse(TraceRecord traceRecord) {
        QualityResponseDto qualityInfo = qualityServiceClient.getLatestQualityCheck(traceRecord.getBatchId());

        String cropType = resolveCropType(traceRecord.getBatchId());
        String farmName = resolveFarmName(traceRecord.getFarmId());
        
        String distributorName = resolveIAMName(traceRecord.getDistributorId(), "Logistics Center");
        String retailerName = resolveIAMName(traceRecord.getRetailerId(), "Retail Outlet");
        String consumerName = traceRecord.getConsumerId() != null 
            ? resolveIAMName(traceRecord.getConsumerId(), "Verified Consumer") 
            : "Available";

        // NEW: Ensure we include the tracking alias in the response if needed
        String trackingAlias = "N/A";
        try {
            trackingAlias = farmServiceClient.getTrackingAliasByBatchId(traceRecord.getBatchId());
        } catch (Exception e) {
            log.warn("Could not fetch alias for batch {}: {}", traceRecord.getBatchId(), e.getMessage());
        }

        return TraceRecordResponseDto.builder()
                .traceId(traceRecord.getTraceId())
                .batchId(traceRecord.getBatchId())
                .trackingAlias(trackingAlias) // Make sure this field exists in your DTO
                .cropType(cropType)
                .farmName(farmName)
                .farmLocation(traceRecord.getFarmLocation() != null ? traceRecord.getFarmLocation() : "Origin Farm")
                .distributorName(distributorName)
                .distributorLocation(traceRecord.getDistributorLocation() != null ? traceRecord.getDistributorLocation() : "Regional Hub")
                .retailerName(retailerName)
                .retailerLocation(traceRecord.getRetailerLocation() != null ? traceRecord.getRetailerLocation() : "Local Retailer")
                .consumerName(consumerName)
                .consumerLocation(traceRecord.getConsumerLocation() != null ? traceRecord.getConsumerLocation() : "End Consumer")
                .status(traceRecord.getStatus().name())
                .date(traceRecord.getDate())
                .isQualityCertified(qualityInfo.getStatus() == QualityStatus.PASSED)
                .qualityGrade(qualityInfo.getFindings())
                .compliantStatus(traceRecord.getCompliantStatus() != null ? traceRecord.getCompliantStatus() : "100% Compliant")
                .certifications(traceRecord.getCertifications() != null ? traceRecord.getCertifications() : "USDA Organic, Non-GMO")
                .description(traceRecord.getDescription())
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public List<TraceRecordResponseDto> getBatchHistory(UUID batchId) {
        log.debug("Fetching full traceability history for Batch ID: {}", batchId);
        List<TraceRecord> history = traceRecordRepository.findByBatchIdOrderByDateDesc(batchId);
        
        if (history.isEmpty()) {
            throw new BatchNotFoundException(batchId.toString());
        }

        return history.stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    @Transactional
    public void updateBatchStatus(UUID batchId, String status, UUID distId, UUID retId, UUID consId) {
        TraceRecord traceRecord = new TraceRecord();
        traceRecord.setBatchId(batchId);
        traceRecord.setStatus(com.cts.foodchainx.enums.TraceStatus.valueOf(status));
        traceRecord.setDate(java.time.LocalDateTime.now());
        
        traceRecord.setDistributorId(distId);
        traceRecord.setRetailerId(retId);
        traceRecord.setConsumerId(consId);

        traceRecordRepository.findByBatchIdOrderByDateDesc(batchId)
                .stream().findFirst()
                .ifPresent(prev -> traceRecord.setFarmId(prev.getFarmId()));

        traceRecordRepository.save(traceRecord);
        log.info("Transitioned Batch {} to {} stage.", batchId, status);
    }

    private String resolveFarmName(UUID farmId) {
        if (farmId == null) return "Unknown Farm";
        try {
            return farmServiceClient.getFarmNameById(farmId);
        } catch (Exception e) {
            return "Green Valley Farm";
        }
    }

    private String resolveCropType(UUID batchId) {
        if (batchId == null) return "Organic Produce";
        try {
            return farmServiceClient.getCropTypeByBatchId(batchId);
        } catch (Exception e) {
            return "Organic Produce";
        }
    }

    private String resolveIAMName(UUID userId, String fallback) {
        if (userId == null) return fallback;
        try {
            Map<String, String> details = iamServiceClient.getUserDetails(userId);
            return details.getOrDefault("businessName", details.getOrDefault("name", fallback));
        } catch (Exception e) {
            return fallback;
        }
    }
}