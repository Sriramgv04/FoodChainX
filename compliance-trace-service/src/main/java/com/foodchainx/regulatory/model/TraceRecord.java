package com.foodchainx.regulatory.model;

import java.time.LocalDateTime;
import java.util.UUID;

import com.cts.foodchainx.enums.TraceStatus;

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
 * Persistence entity representing a single point of traceability in the supply chain.
 * Each record captures a "checkpoint" for a specific production batch, documenting 
 * the movement of goods from the farm through distributors and retailers to the final consumer.
 * <p>This entity is central to the Consumer Transparency Portal, allowing for 
 * a full audit trail of a product's journey.</p>
 */
@Entity
@Table(name = "TRACE_RECORD")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TraceRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "Trace_ID", updatable = false, nullable = false)
    private UUID traceId;

    @Column(name = "batch_id", nullable = false)
    private UUID batchId;

    @Column(name = "Farm_ID")
    private UUID farmId;

    @Column(name = "farm_location")
    private String farmLocation;

    @Column(name = "Distributor_ID") 
    private UUID distributorId;

    @Column(name = "distributor_location")
    private String distributorLocation;

    @Column(name = "Retailer_ID")
    private UUID retailerId;

    @Column(name = "retailer_location")
    private String retailerLocation;

    @Column(name = "Consumer_ID")
    private UUID consumerId;

    @Column(name = "consumer_location")
    private String consumerLocation;

    @Column(name = "Date")
    private LocalDateTime date;

    @Enumerated(EnumType.STRING)
    @Column(name = "Status")
    private TraceStatus status;

    @Column(name = "compliant_status")
    private String compliantStatus;

    @Column(name = "certifications", columnDefinition = "TEXT")
    private String certifications;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;
}