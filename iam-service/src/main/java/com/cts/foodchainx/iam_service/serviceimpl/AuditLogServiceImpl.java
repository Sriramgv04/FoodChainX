package com.cts.foodchainx.iam_service.serviceimpl;

import com.cts.foodchainx.dto.audit.AuditLogResponse;
import com.cts.foodchainx.exception.AuditNotFoundException;
import com.cts.foodchainx.iam_service.model.AuditLog;
import com.cts.foodchainx.iam_service.model.User;
import com.cts.foodchainx.iam_service.repository.AuditLogRepository;
import com.cts.foodchainx.iam_service.service.AuditLogService;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

/**
 * Service responsible for managing system-wide audit logs.
 * <p>
 * This service provides methods to record new security or business events 
 * and retrieve historical logs for compliance and monitoring purposes.
 * </p>
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class AuditLogServiceImpl implements AuditLogService {

    private final AuditLogRepository auditLogRepository;

    /**
     * Creates and persists a new audit entry in the database.
     * * @param user     The {@link User} who performed the action.
     * @param action   The operation name (e.g., "USER_LOGIN", "UPDATE_FARM").
     * @param resource The identifier of the resource affected.
     */
    public void log(User user, String action, String resource) {
        AuditLog entry = AuditLog.builder()
                .user(user)
                .action(action)
                .resource(resource)
                .timestamp(Instant.now())
                .build();
                
        auditLogRepository.save(entry);
    }

    /**
     * Retrieves all audit logs associated with a specific user.
     * * @param user The user whose activity history is being requested.
     * @return A list of {@link AuditLogResponse} DTOs.
     */
    public List<AuditLogResponse> getLogsForUser(User user) {
        List<AuditLogResponse> logs = auditLogRepository.findByUserOrderByTimestampDesc(user).stream()
            .map(this::mapToDto)
            .toList();
            
        if (logs.isEmpty()) {
            throw new AuditNotFoundException("No audit logs found for user: " + user.getEmail());
        }
        
        return logs;
    }

    /**
     * Retrieves all logs across the entire system.
     * Typically used by system administrators or regulators.
     * * @return A complete list of system audit logs.
     */
    @Transactional
    public List<AuditLogResponse> getAllLogs() {
        try {
            return auditLogRepository.findAllByOrderByTimestampDesc().stream()
                    .map(this::mapToDto)
                    .toList();
        } catch (Exception e) {
            log.error("Error fetching audit logs from database", e);
            // Return empty list instead of throwing, allowing dashboard to load
            return List.of();
        }
    }

    /**
     * Helper method to transform an AuditLog entity into a DTO.
     * Updated with Null-Safety to prevent dashboard crashes.
     */
    private AuditLogResponse mapToDto(AuditLog log) {
        // Safe extraction of User ID and Email
        UUID userId = (log.getUser() != null) ? log.getUser().getUserId() : null;
        String userEmail = (log.getUser() != null) ? log.getUser().getEmail() : "Unknown User";

        return new AuditLogResponse(
                log.getAuditId(),
                userId,
                userEmail,
                log.getAction(),
                log.getResource(),
                log.getTimestamp()
        );
    }
}