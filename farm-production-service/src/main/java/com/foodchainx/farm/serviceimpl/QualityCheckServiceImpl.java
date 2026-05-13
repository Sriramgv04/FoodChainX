package com.foodchainx.farm.serviceimpl;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.cts.foodchainx.dto.quality.QualityRequestDto;
import com.cts.foodchainx.dto.quality.QualityResponseDto;
import com.cts.foodchainx.enums.QualityStatus;
import com.cts.foodchainx.enums.TraceStatus;
import com.foodchainx.farm.client.AuditServiceClient;
import com.foodchainx.farm.client.TraceabilityClient;
import com.foodchainx.farm.model.Production;
import com.foodchainx.farm.model.QualityCheck;
import com.foodchainx.farm.repository.ProductionRepository;
import com.foodchainx.farm.repository.QualityCheckRepository;
import com.foodchainx.farm.service.QualityCheckService;

import jakarta.persistence.EntityNotFoundException;
import jakarta.validation.constraints.NotNull;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * Microservice-aligned implementation of QualityCheckService.
 * Decoupled from User and Trace entities, using UUIDs for cross-service tracking.
 */
@Service
@Slf4j
@RequiredArgsConstructor

public class QualityCheckServiceImpl implements QualityCheckService {

    private final QualityCheckRepository qualityRepo;
    private final ProductionRepository batchRepo;
    
    // External Audit Client replaces local TraceRecordRepository
    private final AuditServiceClient auditClient;
    private final TraceabilityClient traceClient;

    @Override
    @Transactional
    public String inspectBatch(@NotNull QualityRequestDto dto) {
        log.info("Starting microservice inspection for Batch ID: {}", dto.getBatchId());

        // 1. Fetch the Local Batch (Same Service)
        Production batch = batchRepo.findById(dto.getBatchId())
                .orElseThrow(() -> new EntityNotFoundException("Batch not found with ID: " + dto.getBatchId()));

        // 2. Create and persist Quality Log using UUIDs
        QualityCheck check = QualityCheck.builder()
                .batchId(batch.getProductionId())  // UUID Reference
                .inspectorId(dto.getInspectorId()) // UUID Reference from DTO
                .findings(dto.getFindings())
                .status(dto.getStatus())
                .date(LocalDate.now())
                .build();
        qualityRepo.save(check);

        // 3. Update the Batch Status locally
        batch.setQualityStatus(dto.getStatus()); 
        batchRepo.save(batch); 

        // 4. Record event in EXTERNAL Traceability via Feign
        TraceStatus traceStatus = (dto.getStatus() == QualityStatus.PASSED) 
                                  ? TraceStatus.QUALITY_CERTIFIED 
                                  : TraceStatus.QUALITY_REJECTED;
                                  
        traceClient.updateTraceStatus(batch.getProductionId(), traceStatus.name(), batch.getFarmId(), null, null, null);
        
        auditClient.sendAuditLog(Map.of(
            "action", "QUALITY_INSPECTION",
            "batchId", batch.getProductionId().toString(),
            "farmId", batch.getFarmId().toString(),
            "status", traceStatus.name(),
            "inspectorId", dto.getInspectorId().toString()
        ));

        return "Inspection completed. Status: " + dto.getStatus();
    }

    @Override
    @Transactional(readOnly = true)
    public List<QualityResponseDto> getInspectionsByStatus(QualityStatus status) {

        var query = (status == null) 
                ? qualityRepo.findAll() 
                : qualityRepo.findByStatusOrderByQualityIdDesc(status);

        return query.stream()
            .map(q -> new QualityResponseDto(
                    q.getQualityId(),
                    q.getBatchId(), // FIX: Now passing the batchId to the DTO constructor
                    q.getDate(), 
                    q.getStatus(),
                    q.getFindings()
            ))
            .toList(); 
    }

    @Override
    @Transactional
    public String removeQualityLog(@NotNull UUID qualityId) {
        log.warn("Removing Quality Log ID: {}. Resetting batch to PENDING.", qualityId);
        
        QualityCheck check = qualityRepo.findById(qualityId)
                .orElseThrow(() -> new EntityNotFoundException("Log not found with ID: " + qualityId));

        // Revert Local Batch Status to PENDING
        Production batch = batchRepo.findById(check.getBatchId())
                .orElseThrow(() -> new EntityNotFoundException("Associated batch not found"));
        
        batch.setQualityStatus(QualityStatus.PENDING);
        batchRepo.save(batch);

        qualityRepo.delete(check);
        
        // Audit the deletion
        auditClient.sendAuditLog(Map.of(
            "action", "DELETE_QUALITY_LOG",
            "logId", qualityId.toString(),
            "batchId", batch.getProductionId().toString()
        ));

        return "Log deleted. Batch status reset to PENDING.";
    }
}