package com.cts.foodchainx.reporting_notification_service.controller;

import com.cts.foodchainx.aspect.Auditable;
import com.cts.foodchainx.dto.notification.NotificationRequestDTO;
import com.cts.foodchainx.dto.notification.NotificationResponseDTO;
import com.cts.foodchainx.reporting_notification_service.service.NotificationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.lang.NonNull;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
@Slf4j
public class NotificationController {

    private final NotificationService notificationService;

    /**
     * Now uses the authenticated context for logging, but still supports 
     * cross-service lookups by UUID if needed.
     */
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<NotificationResponseDTO>> getNotifications(@PathVariable @NonNull UUID userId) {
        String currentUser = SecurityContextHolder.getContext().getAuthentication().getName();
        log.info("User {} is requesting notifications for UUID: {}", currentUser, userId);
        
        List<NotificationResponseDTO> notifications = notificationService.getNotificationsForUser(userId);
        
        // This will now return 200 OK with [] instead of 500 Internal Server Error
        return ResponseEntity.ok(notifications);
    }

    @PatchMapping("/{notificationId}/read")
    @Auditable(action = "MARK_AS_READ", resource = "NOTIFICATION")
    public ResponseEntity<NotificationResponseDTO> markAsRead(@PathVariable @NonNull UUID notificationId) {
        log.info("Marking notification {} as read", notificationId);
        return ResponseEntity.ok(notificationService.markAsRead(notificationId));
    }

    @PostMapping("/send")
    @Auditable(action = "CREATE_NOTIFICATION", resource = "NOTIFICATION")
    public ResponseEntity<NotificationResponseDTO> createInternal(@RequestBody @Valid @NonNull NotificationRequestDTO dto) {
        log.info("Creating notification via internal trigger for user: {}", dto.getUserId());
        NotificationResponseDTO created = notificationService.createNotification(dto);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @DeleteMapping("/{notificationId}")
    @Auditable(action = "DELETE_NOTIFICATION", resource = "NOTIFICATION")
    public ResponseEntity<String> deleteNotification(@PathVariable UUID notificationId) {
        log.info("REST request to delete notification: {}", notificationId);
        notificationService.deleteNotification(notificationId);
        return ResponseEntity.ok("Notification successfully deleted with ID: " + notificationId);
    }
}