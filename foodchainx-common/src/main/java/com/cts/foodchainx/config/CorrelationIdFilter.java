package com.cts.foodchainx.config;

import com.cts.foodchainx.util.AppConstants;
import jakarta.servlet.*;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.MDC;
import org.springframework.stereotype.Component;
import org.springframework.core.annotation.Order;

import java.io.IOException;
import java.util.UUID;

/**
 * Filter to handle Distributed Tracing via Correlation IDs.
 * Ensures every log line across 9 microservices can be linked to a single request.
 */
@Component
@Order(1) // Ensures this runs first
public class CorrelationIdFilter implements Filter {

    @Override
    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain)
            throws IOException, ServletException {
        
        HttpServletRequest httpRequest = (HttpServletRequest) request;
        HttpServletResponse httpResponse = (HttpServletResponse) response;

        // 1. Get ID from Header (sent by Gateway or another Service)
        String correlationId = httpRequest.getHeader(AppConstants.CORRELATION_ID_HEADER);

        // 2. If missing (e.g., first entry point), generate a new UUID
        if (correlationId == null || correlationId.isEmpty()) {
            correlationId = UUID.randomUUID().toString();
        }

        // 3. Put ID into MDC so SLF4J/Logback can print it in logs
        MDC.put("correlationId", correlationId);

        // 4. Add it to the Response header so the Frontend/Client can see it too
        httpResponse.setHeader(AppConstants.CORRELATION_ID_HEADER, correlationId);

        try {
            chain.doFilter(request, response);
        } finally {
            // 5. CRITICAL: Clear MDC after request finishes to prevent memory leaks
            MDC.remove("correlationId");
        }
    }
}