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
 * Microservice-aligned Entity for ProductionBatch.
 * Updated to use UUIDs for compatibility with the Regulatory service.
 */
@Entity
@Table(name = "PRODUCTION")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Production {

    /**
     * Primary Key changed to UUID to match the friend's compliance system.
     */
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "batch_id", updatable = false, nullable = false)
    private UUID productionId;

    /**
     * In Microservices, we store the UUID of the Farm.
     * This allows the Regulatory service to audit the batch using the Farm's ID.
     */
    @Column(name = "Farm_ID", nullable = false)
    private UUID farmId;

    @Column(name = "Crop_Type", length = 100, nullable = false)
    private String cropType;

    @Column(name = "Quantity", nullable = false)
    private Double quantity;

    @Column(name = "Harvest_Date", nullable = false)
    private LocalDate harvestDate;

    @Enumerated(EnumType.STRING)
    @Column(name = "Quality_Status", length = 50, nullable = false)
    private QualityStatus qualityStatus;

    @Column(unique = true, nullable = false)
    private String trackingAlias;

}
