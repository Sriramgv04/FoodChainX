package com.cts.foodchainx.iam_service.repository;

import com.cts.foodchainx.iam_service.model.AuditLog;
import com.cts.foodchainx.iam_service.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public interface AuditLogRepository extends JpaRepository<AuditLog, UUID> {
    
    // Find all logs for a specific user by entity
    List<AuditLog> findByUserOrderByTimestampDesc(User user);

    // Find all logs for a specific user by their userId via property path
    List<AuditLog> findByUser_UserIdOrderByTimestampDesc(UUID userId);

    // Find logs filtered by action type (e.g., "LOGIN", "DELETE")
    List<AuditLog> findByAction(String action);

    // Optional: time-range filter if needed
    List<AuditLog> findByTimestampBetweenOrderByTimestampDesc(Instant from, Instant to);

    // Find all logs sorted by newest first
    List<AuditLog> findAllByOrderByTimestampDesc();
}