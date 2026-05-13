package com.cts.foodchainx.reporting_notification_service.model;

import com.cts.foodchainx.enums.NotificationStatus;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.GenericGenerator;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "notifications")
@Data 
@NoArgsConstructor 
@AllArgsConstructor 
@Builder
public class Notification {

    @Id
    @GeneratedValue(generator = "UUID")
    @GenericGenerator(name = "UUID", strategy = "org.hibernate.id.UUIDGenerator")
    @Column(name = "notification_id", updatable = false, nullable = false)
    private UUID notificationId;

    /**
     * In Microservices, we store the ID only. 
     * The User object lives in the IAM Service.
     */
    @Column(name = "user_id", nullable = false)
    private UUID userId;

    /**
     * Stores the ID of the related entity (e.g., Batch UUID, Shipment UUID).
     */
    @Column(name = "entity_id")
    private UUID entityId;

    @Column(name = "message", nullable = false, length = 500)
    private String message;

    @Column(name = "category")
    private String category;

    @Enumerated(EnumType.STRING)
    @Column(name = "status")
    private NotificationStatus status;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdDate;

    @PrePersist
    protected void onCreate() {
        this.createdDate = LocalDateTime.now();
        if (this.status == null) {
            this.status = NotificationStatus.UNREAD;
        }
    }
}