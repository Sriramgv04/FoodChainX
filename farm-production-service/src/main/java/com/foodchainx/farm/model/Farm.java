package com.foodchainx.farm.model;

import com.cts.foodchainx.enums.CertificationStatus;
import jakarta.persistence.*;
import lombok.*;
import java.util.UUID;

/**
 * Microservice-aligned Entity representing a Farm.
 * Primary keys are updated to UUID to match the Regulatory Service's audit system.
 */
@Entity
@Table(name = "FARM")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Farm {

    /**
     * Updated to UUID to ensure global uniqueness across microservices.
     * This matches the 'Entity_ID' format in your friend's ComplianceRecord.
     */
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "Farm_ID", updatable = false, nullable = false)
    private UUID farmId;

    @Column(name = "Name", length = 255, nullable = false)
    private String name;

    @Column(name = "Location", length = 255)
    private String location;

    /**
     * In Microservices, we store the ID of the User (Farmer) 
     * instead of a direct @ManyToOne object to stay decoupled.
     */
    @Column(name = "Farmer_ID", nullable = false)
    private UUID farmerId;

    @Enumerated(EnumType.STRING)
    @Column(name = "Certification_Status", length = 100)
    private CertificationStatus certificationStatus;
}
