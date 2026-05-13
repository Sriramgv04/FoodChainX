package com.foodchainx.regulatory.serviceimpl;

import com.cts.foodchainx.aspect.Auditable;
import com.cts.foodchainx.enums.*;
import com.cts.foodchainx.exception.AuditNotFoundException;
import com.foodchainx.regulatory.client.FarmServiceClient;
import com.foodchainx.regulatory.model.Audit;
import com.foodchainx.regulatory.model.ComplianceRecord;
import com.foodchainx.regulatory.model.TraceRecord;
import com.foodchainx.regulatory.repository.AuditRepository;
import com.foodchainx.regulatory.repository.TraceRecordRepository;
import com.foodchainx.regulatory.service.AuditService;
import com.foodchainx.regulatory.service.ComplianceRecordService;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Service
@Slf4j
@RequiredArgsConstructor
public class AuditServiceImpl implements AuditService {

    private final AuditRepository auditRepository;
    private final ComplianceRecordService complianceRecordService;
    private final FarmServiceClient farmServiceClient;
    private final TraceRecordRepository traceRecordRepository;

    @Override
    @Auditable(action = "INITIATE_AUDIT_RECORD", resource = "AUDIT_PROCESS")
    public Audit createAudit(Audit audit) {
        log.info("Creating new Audit record for Scope: {}", audit.getScope());
        audit.setDate(LocalDate.now());
        audit.setStatus(AuditStatus.OPEN);
        
        // FIX: Satisfy the NOT NULL constraint with a placeholder
        // This will be overwritten during the finalizeAudit step later.
        if (audit.getFindings() == null) {
            audit.setFindings("AUDIT_INITIATED: Awaiting formal review findings.");
        }
        
        return auditRepository.save(audit);
    }

    @Override
    @Transactional
    @Auditable(action = "FINALIZE_AUDIT_PROCESS", resource = "AUDIT_COMPLIANCE")
    public Audit finalizeAudit(UUID auditId, ComplianceRecord complianceRecord) {
        log.info("Finalizing Audit ID: {} for Entity: {}", auditId, complianceRecord.getEntityId());

        // 1. Fetch current Audit state
        Audit audit = auditRepository.findById(auditId)
                .orElseThrow(() -> new AuditNotFoundException(auditId));

        // 2. Validation: Ensure we aren't finalising an already closed audit
        if (audit.getStatus() == AuditStatus.CLOSED) {
            log.error("Attempted to finalize a closed audit: {}", auditId);
            throw new IllegalStateException("Cannot finalize compliance: The audit is already CLOSED.");
        }

        // 3. Setup and save Compliance Record FIRST
        // This must happen while audit status is still OPEN to pass validation
        complianceRecord.setAuditId(auditId);
        complianceRecordService.createComplianceRecord(complianceRecord);

        // 4. Update Audit status to CLOSED and save
        audit.setStatus(AuditStatus.CLOSED);
        if (complianceRecord.getNotes() != null) {
            audit.setFindings(complianceRecord.getNotes());
        }
        auditRepository.save(audit);

        // 5. Update Traceability Journey
        TraceRecord trace = new TraceRecord();
        trace.setBatchId(complianceRecord.getEntityId());
        trace.setDate(LocalDateTime.now());

        if (complianceRecord.getResult() == ComplianceResult.PASSED) {
            trace.setStatus(TraceStatus.QUALITY_CERTIFIED);
        } else {
            trace.setStatus(TraceStatus.QUALITY_REJECTED);
        }

        if (complianceRecord.getType() == ComplianceType.FARMER) {
            trace.setFarmId(complianceRecord.getEntityId());
        }

        traceRecordRepository.save(trace);
        log.info("Trace journey updated for entity: {}", complianceRecord.getEntityId());

        // 6. Cross-service automation via Feign (Update Farm Status)
        if (complianceRecord.getType() == ComplianceType.FARMER) {
            CertificationStatus newStatus = (complianceRecord.getResult() == ComplianceResult.PASSED) 
                    ? CertificationStatus.APPROVED 
                    : CertificationStatus.REJECTED;
            
            log.info("Attempting to update Farm {} status via Feign to {}", complianceRecord.getEntityId(), newStatus);
            farmServiceClient.updateFarmStatus(complianceRecord.getEntityId(), newStatus);
            log.info("Farm status updated successfully for Farm ID {} to {}", complianceRecord.getEntityId(), newStatus);
        }

        return audit;
    }

    @Override
    public Audit closeAudit(UUID auditId) {
        Audit audit = auditRepository.findById(auditId)
                .orElseThrow(() -> new AuditNotFoundException(auditId));
        audit.setStatus(AuditStatus.CLOSED);
        return auditRepository.save(audit);
    }
}