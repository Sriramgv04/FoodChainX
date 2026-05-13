package com.cts.foodchainx.config;

import feign.RequestInterceptor;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

/**
 * Shared Feign Configuration to propagate security headers across microservices.
 */
@Configuration
public class SharedFeignConfig {

    @Bean
    public RequestInterceptor commonHeaderInterceptor() {
        return requestTemplate -> {
            ServletRequestAttributes attributes = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
            
            if (attributes != null) {
                HttpServletRequest request = attributes.getRequest();
                
                // 1. Get the headers from the incoming request
                String email = request.getHeader("X-User-Email");
                String roles = request.getHeader("X-User-Roles");
                String correlationId = request.getHeader("X-Correlation-ID");

                // 2. Attach them to the outgoing Feign request
                if (email != null) {
                    requestTemplate.header("X-User-Email", email);
                }
                if (roles != null) {
                    requestTemplate.header("X-User-Roles", roles);
                }
                if (correlationId != null) {
                    requestTemplate.header("X-Correlation-ID", correlationId);
                }
            }
        };
    }
}