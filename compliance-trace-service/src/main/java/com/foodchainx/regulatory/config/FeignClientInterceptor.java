package com.foodchainx.regulatory.config;

import feign.RequestInterceptor;
import feign.RequestTemplate;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

@Component
public class FeignClientInterceptor implements RequestInterceptor {

    @Override
    public void apply(RequestTemplate template) {
        ServletRequestAttributes attributes = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
        
        if (attributes != null) {
            HttpServletRequest request = attributes.getRequest();
            
            // 1. Forward the JWT Token if it exists
            String authHeader = request.getHeader("Authorization");
            if (authHeader != null) {
                template.header("Authorization", authHeader);
            }

            // 2. Forward the Gateway Headers (Email and Roles)
            // This is critical for your GatewayHeaderFilter to work in the next service
            String email = request.getHeader("X-User-Email");
            String roles = request.getHeader("X-User-Roles");

            if (email != null) template.header("X-User-Email", email);
            if (roles != null) template.header("X-User-Roles", roles);
        }
    }
}

