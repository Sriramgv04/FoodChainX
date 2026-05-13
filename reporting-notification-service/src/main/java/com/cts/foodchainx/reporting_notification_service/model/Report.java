package com.cts.foodchainx.reporting_notification_service.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "reports")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class Report {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID reportId;

    @Column(nullable = false)
    private String scope;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String metrics; // JSON string of the Map

    private LocalDate generatedDate;
}