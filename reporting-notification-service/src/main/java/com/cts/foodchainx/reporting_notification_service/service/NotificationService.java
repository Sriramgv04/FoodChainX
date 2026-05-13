package com.cts.foodchainx.reporting_notification_service.service;

import com.cts.foodchainx.dto.notification.NotificationRequestDTO;
import com.cts.foodchainx.dto.notification.NotificationResponseDTO;
import org.springframework.lang.NonNull;

import java.util.List;
import java.util.UUID;

public interface NotificationService {
    /**
     * Fetches all alerts for a specific user using their UUID.
     */
    List<NotificationResponseDTO> getNotificationsForUser(@NonNull UUID userId);

    /**
     * Updates a single notification's status to READ.
     */
    NotificationResponseDTO markAsRead(@NonNull UUID notificationId);

    /**
     * Creates a new notification record in the utility database.
     */
    NotificationResponseDTO createNotification(@NonNull NotificationRequestDTO dto);

    /**
     * Permanently removes a notification.
     */
    void deleteNotification(@NonNull UUID notificationId);
}