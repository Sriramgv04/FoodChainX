package com.foodchainx.regulatory.serviceimpl;

import com.cts.foodchainx.aspect.Auditable;
import com.cts.foodchainx.enums.AuditStatus;
import com.cts.foodchainx.enums.ComplianceResult;
import com.cts.foodchainx.exception.AuditNotFoundException;
import com.cts.foodchainx.exception.ComplianceRecordNotFoundException;
import com.foodchainx.regulatory.model.Audit;
import com.foodchainx.regulatory.model.ComplianceRecord;
import com.foodchainx.regulatory.repository.AuditRepository;
import com.foodchainx.regulatory.repository.ComplianceRecordRepository;
import com.foodchainx.regulatory.service.ComplianceRecordService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

/**
 * Service implementation for managing compliance records within the FoodChainX system.
 * This class handles the persistence of regulatory audit results and provides
 * retrieval methods for tracking entity compliance history.
 */
@Service
@Slf4j
@RequiredArgsConstructor  
public class ComplianceRecordServiceImpl implements ComplianceRecordService {

    private final ComplianceRecordRepository complianceRecordRepository;
    private final AuditRepository auditRepository;

    /**
     * Records a new compliance audit result for a supply chain entity.
     * Automatically assigns the current system date as the audit date.
     * * @param complianceRecord The record containing entity ID, type, and result.
     * @return The persisted {@link ComplianceRecord} entity.
     */
    @Override
    @Auditable(action = "CREATE_COMPLIANCE_RECORD", resource = "COMPLIANCE")
    public ComplianceRecord createComplianceRecord(ComplianceRecord complianceRecord) {

        if (complianceRecord.getAuditId() != null) {
            Audit audit = auditRepository.findById(complianceRecord.getAuditId())
                    .orElseThrow(() -> new AuditNotFoundException(complianceRecord.getAuditId()));
            
            if (audit.getStatus() != AuditStatus.OPEN) {
                throw new IllegalStateException("Compliance record cannot be created: Associated audit is " + audit.getStatus());
            }
        } else {
            // Optional: Block creation if no audit ID is provided at all
            throw new IllegalArgumentException("Compliance records must be associated with an Audit ID.");
        }

        if (complianceRecord.getDate() == null) {
            complianceRecord.setDate(LocalDate.now());
        }

        if (complianceRecord.getMetadata() != null && complianceRecord.getMetadata().containsKey("detailedNotes")) {
            String notes = String.valueOf(complianceRecord.getMetadata().get("detailedNotes"));
            complianceRecord.setNotes(notes);
        }
        
        ComplianceRecord savedRecord = complianceRecordRepository.save(complianceRecord);
        log.info("Regulator created a new {} compliance record for Entity: {}", 
                 savedRecord.getType(), savedRecord.getEntityId());
        
        return savedRecord;
    }

    /**
     * Retrieves the complete compliance audit history for a specific actor.
     * * @param entityId The unique identifier of the Farm, Distributor, or Retailer.
     * @return A list of {@link ComplianceRecord} objects for the specified entity.
     */
    @Override
    public List<ComplianceRecord> getHistoryByEntity(UUID entityId) {
        List<ComplianceRecord> records = complianceRecordRepository.findByEntityIdOrderByDateDesc(entityId);
        
        if (records.isEmpty()) {
            log.warn("No compliance records found for entity ID: {}", entityId);
            throw new ComplianceRecordNotFoundException(entityId);
        }
        return records;
    }

    /**
     * Filters and retrieves all compliance records that resulted in a failure.
     * Primarily used by regulators to identify high-risk participants in the chain.
     * * @return A list of records with a {@link ComplianceResult#FAILED} status.
     */
    @Override
    public List<ComplianceRecord> getFailedRecords() {
        List<ComplianceRecord> failedRecords = complianceRecordRepository.findByResult(ComplianceResult.FAILED);
        
        if (failedRecords.isEmpty()) {
            log.info("Clean audit slate: No failed compliance records found.");
            throw new ComplianceRecordNotFoundException("No failed compliance records found in the system.");
        }
        return failedRecords;
    }
}
