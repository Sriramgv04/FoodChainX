package com.cts.foodchainx.logistics.client;

import java.util.Map;

import org.springframework.stereotype.Component;

import lombok.extern.slf4j.Slf4j;

@Component
@Slf4j
public class AuditServiceFallback implements AuditServiceClient {

    @Override
    public void sendAuditLog(Map<String, String> logData) {
        log.warn("FALLBACK: Audit log for action [{}] could not be sent to IAM-Service.", logData.get("action"));
    }
}