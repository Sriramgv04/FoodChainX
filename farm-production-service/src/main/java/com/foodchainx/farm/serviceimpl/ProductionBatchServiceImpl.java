package com.foodchainx.farm.serviceimpl;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.foodchainx.farm.client.AuditServiceClient;
import com.foodchainx.farm.client.TraceabilityClient;
import com.foodchainx.farm.client.UserClient;
import com.cts.foodchainx.dto.batch.BatchDetailResponseDto;
import com.cts.foodchainx.dto.batch.BatchRequestDto;
import com.cts.foodchainx.dto.batch.BatchResponseDto;
import com.cts.foodchainx.dto.quality.QualityRequestDto;
import com.cts.foodchainx.dto.user.UserDTO;
import com.cts.foodchainx.enums.CertificationStatus;
import com.cts.foodchainx.enums.QualityStatus;
import com.cts.foodchainx.enums.TraceStatus;
import com.foodchainx.farm.model.Farm;
import com.foodchainx.farm.model.Production;
import com.foodchainx.farm.model.QualityCheck;
import com.foodchainx.farm.repository.FarmRepository;
import com.foodchainx.farm.repository.ProductionRepository;
import com.foodchainx.farm.repository.QualityCheckRepository;
import com.foodchainx.farm.service.ProductionService;

import jakarta.persistence.EntityNotFoundException;
import jakarta.validation.constraints.NotNull;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
@RequiredArgsConstructor
public class ProductionBatchServiceImpl implements ProductionService {

    private final ProductionRepository batchRepository;
    private final FarmRepository farmRepository;
    private final QualityCheckRepository qualityRepo;
    private final AuditServiceClient auditClient;
    private final UserClient userClient;
    private final TraceabilityClient traceClient;

    @Override
    @Transactional
    public BatchResponseDto createBatch(@NotNull BatchRequestDto dto, String email) {
        log.info("Processing harvest locally for Farm ID: {}", dto.getFarmId());

        UserDTO user = userClient.getUserByEmail(email);
        if (user == null) {
            throw new IllegalStateException("User Service unavailable. Cannot log harvest.");
        }

        Farm farm = farmRepository.findById(dto.getFarmId())
                .orElseThrow(() -> new EntityNotFoundException("Farm not found locally"));

        // Fix 2: Direct Enum comparison is cleaner
        if (farm.getCertificationStatus() != CertificationStatus.APPROVED) {
            throw new IllegalStateException("Harvest blocked: Farm status is " + farm.getCertificationStatus());
        }

        Production batch = Production.builder()
                .farmId(dto.getFarmId())
                .cropType(dto.getCropType())
                .quantity(dto.getQuantity())
                .harvestDate(dto.getHarvestDate())
                .qualityStatus(QualityStatus.PENDING)
                .trackingAlias(generateShortCode())
                .build();

        Production saved = batchRepository.save(batch);

        // Batch is persisted with qualityStatus=PENDING — no placeholder QualityCheck row
        // is created here because inspector_id is NOT NULL and a real inspector only
        // exists when a regulator performs an actual quality check.
        // See performQualityCheck(...) which creates QualityCheck rows properly.

        auditClient.sendAuditLog(Map.of(
            "action", "HARVEST_BATCH",
            "resource", "Batch: " + saved.getCropType() + " from " + farm.getName(), // Meaningful name
            "email", user.email()
        ));

        traceClient.updateTraceStatus(saved.getProductionId(), "HARVESTED", farm.getFarmId(), null, null, null);
        return new BatchResponseDto(saved.getProductionId(), saved.getCropType(), saved.getQualityStatus().name(), saved.getQuantity(), saved.getHarvestDate(), saved.getTrackingAlias());
    }

    @Override
    @Transactional
    public String performQualityCheck(@NotNull QualityRequestDto dto, String email) {

        UserDTO user = userClient.getUserByEmail(email);
        if (user == null) {
            throw new IllegalStateException("User Service unavailable. Cannot process quality check.");
        }
        // 1. Find the batch
        Production batch = batchRepository.findById(dto.getBatchId())
                .orElseThrow(() -> new EntityNotFoundException("Batch not found: " + dto.getBatchId()));

        // 2. Business Rule: Don't check if already finalized
        if (batch.getQualityStatus() != QualityStatus.PENDING) {
            throw new IllegalStateException("Quality check already finalized.");
        }

        // 3. Save the Quality Check record locally
        QualityCheck check = QualityCheck.builder()
                .batchId(batch.getProductionId())
                .inspectorId(dto.getInspectorId()) 
                .findings(dto.getFindings())
                .status(dto.getStatus())
                .date(LocalDate.now())
                .build();
        
        qualityRepo.save(check);

        // 4. Update the Batch status
        batch.setQualityStatus(dto.getStatus());
        batchRepository.save(batch);

        TraceStatus traceStatus = switch (dto.getStatus()) {
            case PASSED -> TraceStatus.QUALITY_CERTIFIED;
            case REJECTED -> TraceStatus.QUALITY_REJECTED;
            default -> throw new IllegalArgumentException("Cannot finalize trace for status: " + dto.getStatus());
        };

        traceClient.updateTraceStatus(batch.getProductionId(), traceStatus.name(), batch.getFarmId(), null, null, null);

        // 5. Send audit log to external service
        auditClient.sendAuditLog(Map.of(
            "action", "QUALITY_INSPECTION",
            "resource", "Inspection for Batch " + batch.getProductionId() + ": " + dto.getStatus(), 
            "email", user.email()
        ));

        return "Quality check processed. Batch status updated to: " + dto.getStatus();
    }

    @Override
    public BatchDetailResponseDto getBatchDetail(@NotNull UUID batchId) {
        Production batch = batchRepository.findById(batchId)
                .orElseThrow(() -> new EntityNotFoundException("Batch ID not found"));

        // Fix 3: Use farmRepository instead of farmClient (since they are in the same module)
        Farm farm = farmRepository.findById(batch.getFarmId())
                .orElseThrow(() -> new EntityNotFoundException("Farm data not found for this batch"));

        List<String> findingsList = qualityRepo.findByBatchId(batchId).stream()
                .map(QualityCheck::getFindings)
                .toList(); 

        return new BatchDetailResponseDto(
                batch.getProductionId(),
                batch.getCropType(),
                batch.getQuantity(),
                batch.getQualityStatus().name(),
                findingsList,
                farm.getName(),     
                farm.getLocation()  
        );
    }

    @Override
    public BatchResponseDto getBatchById(@NotNull UUID batchId) {
        Production batch = batchRepository.findById(batchId)
                .orElseThrow(() -> new EntityNotFoundException("Batch not found"));
        return new BatchResponseDto(batch.getProductionId(), batch.getCropType(), batch.getQualityStatus().name(), batch.getQuantity(), batch.getHarvestDate(), batch.getTrackingAlias());
    }

    @Override
    public List<BatchResponseDto> getBatchesByFarm(@NotNull UUID farmId) {
        return batchRepository.findByFarmIdOrderByProductionIdDesc(farmId).stream()
                .map(batch -> new BatchResponseDto(batch.getProductionId(), batch.getCropType(), batch.getQualityStatus().name(), batch.getQuantity(), batch.getHarvestDate(), batch.getTrackingAlias()))
                .toList();
    }

    @Override
    public List<BatchResponseDto> getPendingBatches() {
        return batchRepository.findByQualityStatusOrderByProductionIdDesc(QualityStatus.PENDING).stream()
                .map(batch -> new BatchResponseDto(batch.getProductionId(), batch.getCropType(), batch.getQualityStatus().name(), batch.getQuantity(), batch.getHarvestDate(), batch.getTrackingAlias()))
                .toList();
    }

    @Override
    @Transactional
    public String deleteBatch(@NotNull UUID batchId) {
        Production batch = batchRepository.findById(batchId)
                .orElseThrow(() -> new EntityNotFoundException("Batch not found"));

        if (batch.getQualityStatus() == QualityStatus.PASSED) {
            throw new IllegalStateException("Cannot delete a certified batch.");
        }

        // Delete associated quality check records first to avoid FK constraint violation.
        // The QUALITY_CHECK table still has a DB-level FK on batch_id from when the
        // @OneToMany relationship existed — ddl-auto=update never drops constraints.
        qualityRepo.deleteByBatchId(batchId);

        batchRepository.delete(batch);
        return "Batch deleted successfully.";
    }

    @Override
    public List<BatchDetailResponseDto> getAvailableBatches() {
        log.info("Listing all PASSED batches for shipment eligibility.");
        return batchRepository.findByQualityStatusOrderByProductionIdDesc(QualityStatus.PASSED).stream()
                .map(batch -> {
                    Farm farm = farmRepository.findById(batch.getFarmId()).orElse(null);
                    List<String> findings = qualityRepo.findByBatchId(batch.getProductionId()).stream()
                            .map(QualityCheck::getFindings)
                            .toList();
                    return new BatchDetailResponseDto(
                            batch.getProductionId(),
                            batch.getCropType(),
                            batch.getQuantity(),
                            batch.getQualityStatus().name(),
                            findings,
                            farm != null ? farm.getName() : "Unknown Farm",
                            farm != null ? farm.getLocation() : "Unknown Location"
                    );
                })
                .toList();
    }

    // Helper method to generate a short unique code
    private String generateShortCode() {
        return "FCX-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }

    @Override
    public UUID getBatchIdByTrackingAlias(String alias) {
        return batchRepository.findByTrackingAlias(alias)
                .map(Production::getProductionId)
                .orElseThrow(() -> new EntityNotFoundException("Batch not found with alias: " + alias));
    }
}