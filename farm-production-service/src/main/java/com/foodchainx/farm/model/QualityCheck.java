package com.foodchainx.farm.model;
import java.time.LocalDate;
import java.util.UUID;

import com.cts.foodchainx.enums.QualityStatus;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Microservice-aligned Entity for QualityCheck.
 * Links to ProductionBatch and Inspector via UUIDs to support 
 * distributed audits and regulatory tracking.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Entity
@Table(name = "QUALITY_CHECK")
public class QualityCheck {

    /**
     * Updated to UUID to match the friend's ComplianceRecord system.
     */
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "quality_id", updatable = false, nullable = false)
    private UUID qualityId;

    /**
     * Reference to the ProductionBatch UUID. 
     * In a microservice, we store the ID rather than a @ManyToOne object 
     * if these entities are managed by different services.
     */
    @Column(name = "batch_id", nullable = false)
    private UUID batchId;

    /**
     * Reference to the Inspector (User) UUID.
     * The User entity usually lives in a separate Identity/Auth service.
     */
    @Column(name = "inspector_id")
    private UUID inspectorId;

    @Column(name = "inspection_date", nullable = false)
    private LocalDate date;

    /**
     * Findings from the inspection.
     * TEXT column is used to store long notes.
     */
    @Column(name = "findings", columnDefinition="TEXT")
    private String findings;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", length = 50)
    private QualityStatus status;
}
