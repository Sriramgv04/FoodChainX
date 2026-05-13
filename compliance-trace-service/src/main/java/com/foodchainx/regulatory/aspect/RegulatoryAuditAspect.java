package com.foodchainx.regulatory.aspect;

import java.util.HashMap;
import java.util.Map;

import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.annotation.AfterReturning;
import org.aspectj.lang.annotation.Aspect;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import com.cts.foodchainx.aspect.Auditable;
import com.foodchainx.regulatory.client.AuditServiceClient;

import lombok.RequiredArgsConstructor;

@Aspect
@Component
@RequiredArgsConstructor
public class RegulatoryAuditAspect {
    private final AuditServiceClient auditServiceClient;

    @AfterReturning("@annotation(auditable)")
    public void after(JoinPoint joinPoint, Auditable auditable) {
        // Get email from the header (populated by your SharedFeignConfig/Gateway)
        ServletRequestAttributes attr = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
        String userEmail = attr.getRequest().getHeader("X-User-Email");

        Map<String, String> logData = new HashMap<>();
        logData.put("email", userEmail);
        logData.put("action", auditable.action());
        logData.put("resource", auditable.resource());

        // Send to IAM service to save in the central audit table
        auditServiceClient.sendAuditLog(logData);
    }
}
