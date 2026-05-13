package com.cts.foodchainx.inventory_sale.aspect;

import com.cts.foodchainx.aspect.Auditable;
import com.cts.foodchainx.inventory_sale.client.AuditServiceClient;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.annotation.AfterReturning;
import org.aspectj.lang.annotation.Aspect;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.util.HashMap;
import java.util.Map;

/**
 * AOP Aspect for auditing inventory and sale operations in the FoodChainX platform.
 * <p>
 * Intercepts methods annotated with {@link Auditable} and forwards the audit
 * event (email, action, resource) to the IAM service for central audit logging.
 * The user email is resolved from the {@code X-User-Email} header, which is
 * populated by the API Gateway or the SharedFeignConfig propagation.
 * </p>
 */
@Aspect
@Component
@Slf4j
@RequiredArgsConstructor
public class InventoryAuditAspect {

    private final AuditServiceClient auditServiceClient;

    /**
     * Runs after any method annotated with {@link Auditable} returns successfully.
     * Extracts the user email from the request header and sends the audit log to IAM service.
     * Best-effort: if audit logging fails, the main operation is NOT affected.
     */
    @AfterReturning("@annotation(auditable)")
    public void after(JoinPoint joinPoint, Auditable auditable) {
        try {
            String userEmail = null;

            // Try gateway header first (X-User-Email)
            ServletRequestAttributes attr = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
            if (attr != null) {
                userEmail = attr.getRequest().getHeader("X-User-Email");
            }

            // Fallback: get email from JWT subject (SecurityContext)
            if (userEmail == null) {
                Authentication auth = SecurityContextHolder.getContext().getAuthentication();
                if (auth != null && auth.getPrincipal() != null) {
                    userEmail = auth.getPrincipal().toString();
                }
            }

            Map<String, String> logData = new HashMap<>();
            logData.put("email", userEmail);
            logData.put("action", auditable.action());
            logData.put("resource", auditable.resource());

            // Send to IAM service to save in the central audit table
            auditServiceClient.sendAuditLog(logData);
            log.debug("Audit log sent: action={}, resource={}, user={}", auditable.action(), auditable.resource(), userEmail);

        } catch (Exception ex) {
            // Best-effort: never crash the main API due to audit failure
            log.warn("Audit logging failed for action={}, resource={}. Reason: {}",
                    auditable.action(), auditable.resource(), ex.getMessage());
        }
    }
}
