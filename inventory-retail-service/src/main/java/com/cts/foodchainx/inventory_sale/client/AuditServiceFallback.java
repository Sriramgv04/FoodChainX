package com.cts.foodchainx.inventory_sale.client;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.Map;

/**
 * Fallback for AuditServiceClient.
 * Logs a warning when IAM service is unavailable — the main operation is NOT affected.
 */
@Component
@Slf4j
public class AuditServiceFallback implements AuditServiceClient {

    @Override
    public void sendAuditLog(Map<String, String> logData) {
        log.warn("Fallback: IAM Service unavailable. Audit log not sent: action={}, resource={}",
                logData.get("action"), logData.get("resource"));
    }
}
