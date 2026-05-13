package com.cts.foodchainx.reporting_notification_service.serviceImpl;

import com.cts.foodchainx.dto.notification.NotificationRequestDTO;
import com.cts.foodchainx.dto.notification.NotificationResponseDTO;
import com.cts.foodchainx.enums.NotificationStatus;
import com.cts.foodchainx.exception.NotificationNotFoundException;
import com.cts.foodchainx.reporting_notification_service.model.Notification;
import com.cts.foodchainx.reporting_notification_service.repository.NotificationRepository;
import com.cts.foodchainx.reporting_notification_service.service.NotificationService;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@Slf4j
@RequiredArgsConstructor
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository repository;

    @Override
    public List<NotificationResponseDTO> getNotificationsForUser(@NonNull UUID userId) {
        log.info("User {} is retrieving their alerts.", userId);
        
        // Logical change: Fetch the list. If it's empty, it stays empty.
        List<Notification> list = repository.findByUserIdOrderByCreatedDateDesc(userId);
        
        // REMOVED: throw new NotificationNotFoundException(...)
        // Reason: A user with zero notifications is a valid state, not an error.
        
        return list.stream()
                   .map(this::mapToResponseDTO)
                   .toList(); 
    }

    @Override
    @Transactional
    public NotificationResponseDTO markAsRead(@NonNull UUID notificationId) {
        // 1. Get current user email from security context
        String currentUserEmail = org.springframework.security.core.context.SecurityContextHolder
                                    .getContext().getAuthentication().getName();

        Notification n = repository.findById(notificationId)
                .orElseThrow(() -> new NotificationNotFoundException("Notification not found"));

        // 2. Ownership Check (Optional but recommended)
        // if (!n.getUserEmail().equals(currentUserEmail)) { throw new AccessDeniedException(...); }

        n.setStatus(NotificationStatus.READ);
        return mapToResponseDTO(repository.save(n));
    }

    @Override
    public NotificationResponseDTO createNotification(@NonNull NotificationRequestDTO dto) {
        log.info("Creating notification for user: {}", dto.getUserId());

        // Refactor: We no longer fetch the User object from a local DB.
        // We trust the UUID provided by the RequestDTO.
        Notification notification = Notification.builder()
                .userId(dto.getUserId())
                .entityId(dto.getEntityId())
                .message(dto.getMessage())
                .category(dto.getCategory())
                .status(NotificationStatus.UNREAD)
                .createdDate(LocalDateTime.now())
                .build();

        Notification saved = repository.save(notification);
        return mapToResponseDTO(saved);
    }

    @Override
    public void deleteNotification(UUID notificationId) {
        log.info("Deleting notification: {}", notificationId);
        
        // Change notificationRepository to repository
        if (!repository.existsById(notificationId)) {
            throw new RuntimeException("Cannot delete: Notification not found");
        }
        
        repository.deleteById(notificationId);
    }

    private NotificationResponseDTO mapToResponseDTO(Notification n) {
        return NotificationResponseDTO.builder()
                .notificationId(n.getNotificationId())
                .userId(n.getUserId())
                .entityId(n.getEntityId())
                .message(n.getMessage())
                .category(n.getCategory())
                .status(n.getStatus().name())
                .createdDate(n.getCreatedDate())
                .build();
    }
}