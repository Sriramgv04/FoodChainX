package com.cts.foodchainx.reporting_notification_service.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Arrays;
import java.util.List;

/**
 * Filter to extract user identity and roles from Gateway-propagated headers.
 * This enables stateless role-based security without requiring a direct User DB connection.
 */
@Component
public class GatewayHeaderFilter extends OncePerRequestFilter {

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        // Headers sent by the API Gateway after JWT validation
        String email = request.getHeader("X-User-Email");
        String rolesHeader = request.getHeader("X-User-Roles");

        if (email != null && rolesHeader != null) {
            // Cleans the roles string (removes brackets and quotes sent by the Gateway)
            String cleanedRoles = rolesHeader.replaceAll("[\\[\\]\"]", "").trim();
            
            List<SimpleGrantedAuthority> authorities = Arrays.stream(cleanedRoles.split(","))
                    .map(String::trim)
                    .filter(role -> !role.isEmpty())
                    // Standardizes role format to ROLE_ADMIN, ROLE_FARMER, etc.
                    .map(role -> role.startsWith("ROLE_") ? role : "ROLE_" + role)
                    .map(SimpleGrantedAuthority::new)
                    .toList();

            // Store the email as the 'principal' in the SecurityContext
            UsernamePasswordAuthenticationToken auth = 
                    new UsernamePasswordAuthenticationToken(email, null, authorities);
            
            SecurityContextHolder.getContext().setAuthentication(auth);
        }

        filterChain.doFilter(request, response);
    }
}