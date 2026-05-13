package com.foodchainx.farm.aspect; // 1. Change to your service package

import java.util.HashMap;
import java.util.Map;

import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.annotation.AfterReturning;
import org.aspectj.lang.annotation.Aspect;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import com.cts.foodchainx.aspect.Auditable;
import com.foodchainx.farm.client.AuditServiceClient; // 2. Change to your local client

import lombok.RequiredArgsConstructor;

@Aspect
@Component
@RequiredArgsConstructor
public class FarmAuditAspect { // 3. Renamed to match the Farm service context
    
    private final AuditServiceClient auditServiceClient;

    @AfterReturning("@annotation(auditable)")
    public void after(JoinPoint joinPoint, Auditable auditable) {
        // Get email from the header (populated by the Gateway)
        ServletRequestAttributes attr = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
        
        if (attr != null) {
            String userEmail = attr.getRequest().getHeader("X-User-Email");

            Map<String, String> logData = new HashMap<>();
            logData.put("email", userEmail != null ? userEmail : "SYSTEM");
            logData.put("action", auditable.action());
            logData.put("resource", auditable.resource());

            // Send to the central Audit service
            auditServiceClient.sendAuditLog(logData);
        }
    }
}
