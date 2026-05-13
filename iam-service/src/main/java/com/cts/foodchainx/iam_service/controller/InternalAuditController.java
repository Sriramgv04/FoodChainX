package com.cts.foodchainx.iam_service.controller;

import java.util.Map;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.cts.foodchainx.iam_service.model.AuditLog;
import com.cts.foodchainx.iam_service.model.User;
import com.cts.foodchainx.iam_service.repository.AuditLogRepository;
import com.cts.foodchainx.iam_service.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/internal/audit")
@RequiredArgsConstructor
public class InternalAuditController {
    private final AuditLogRepository auditLogRepository;
    private final UserRepository userRepository;

    @PostMapping("/log")
    public void saveLog(@RequestBody Map<String, String> logData) {
        User user = userRepository.findByEmailIgnoreCase(logData.get("email")).orElse(null);
        
        AuditLog logEntry = AuditLog.builder()
            .user(user)
            .action(logData.get("action"))
            .resource(logData.get("resource"))
            .timestamp(java.time.Instant.now())
            .build();
        auditLogRepository.save(logEntry);
    }
}
