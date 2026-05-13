package com.cts.foodchainx.reporting_notification_service.repository;

import com.cts.foodchainx.reporting_notification_service.model.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import com.cts.foodchainx.enums.NotificationStatus;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.UUID;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, UUID> {
    List<Notification> findByUserIdOrderByCreatedDateDesc(UUID userId);
    
    // For the "Reporting" part: Count unread alerts
    long countByUserIdAndStatus(UUID userId, NotificationStatus status);
}