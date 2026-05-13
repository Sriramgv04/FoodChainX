package com.cts.foodchainx.iam_service.aspect;

import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.annotation.AfterReturning;
import org.aspectj.lang.annotation.Aspect;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import com.cts.foodchainx.aspect.Auditable;
import com.cts.foodchainx.iam_service.model.AuditLog;
import com.cts.foodchainx.iam_service.model.User;
import com.cts.foodchainx.iam_service.repository.AuditLogRepository;

import lombok.RequiredArgsConstructor;

@Aspect
@Component
@RequiredArgsConstructor // Add this for injection
public class AuditAspect {
    private final AuditLogRepository auditLogRepository;

    @AfterReturning("@annotation(auditable)")
    public void after(JoinPoint joinPoint, Auditable auditable) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User currentUser = null;
        if (auth != null) {
            currentUser = (User) auth.getPrincipal();
        }

        AuditLog logEntry = AuditLog.builder()
            .user(currentUser)
            .action(auditable.action())
            .resource(auditable.resource())
            .timestamp(java.time.Instant.now()) // Use Instant to match our new model
            .build();

        auditLogRepository.save(logEntry); // This creates the database row!
    }
}