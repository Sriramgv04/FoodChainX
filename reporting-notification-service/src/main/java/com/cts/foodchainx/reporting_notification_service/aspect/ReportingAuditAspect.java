package com.cts.foodchainx.reporting_notification_service.aspect;

import java.util.HashMap;
import java.util.Map;
import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.annotation.AfterReturning;
import org.aspectj.lang.annotation.Aspect;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import com.cts.foodchainx.aspect.Auditable; // From your common library
import com.cts.foodchainx.reporting_notification_service.client.AuditServiceClient; // You'll need to create this Feign client

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Aspect
@Component
@RequiredArgsConstructor
@Slf4j
public class ReportingAuditAspect {

    private final AuditServiceClient auditServiceClient;

    @AfterReturning("@annotation(auditable)")
    public void logAuditAction(JoinPoint joinPoint, Auditable auditable) {
        ServletRequestAttributes attr = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
        
        // Safety check to ensure we are within an HTTP request context
        if (attr == null) {
            log.warn("Could not find request attributes for auditing action: {}", auditable.action());
            return;
        }

        String userEmail = attr.getRequest().getHeader("X-User-Email");

        Map<String, String> logData = new HashMap<>();
        // Default to "SYSTEM" if the gateway didn't provide an email (e.g., internal system calls)
        logData.put("email", (userEmail != null && !userEmail.isEmpty()) ? userEmail : "SYSTEM");
        logData.put("action", auditable.action());
        logData.put("resource", auditable.resource());

        try {
            log.info("Bypassing actual Feign call to IAM for testing...");
            // auditServiceClient.sendAuditLog(logData); // <--- COMMENT THIS LINE
            log.info("Audit log data: {}", logData); 
        } catch (Exception e) {
            log.error("Failed to send audit log: {}", e.getMessage());
        }
    }
}