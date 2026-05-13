package com.foodchainx.farm.config;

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

@Component
public class GatewayHeaderFilter extends OncePerRequestFilter {

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        String path = request.getRequestURI();

        if (path.contains("/internal/")) {
        filterChain.doFilter(request, response);
        return;
    }

        String email = request.getHeader("X-User-Email");
        String rolesHeader = request.getHeader("X-User-Roles");

        if (email != null && rolesHeader != null) {
            // Standardizing the role cleaning to match your working service
            // Removes brackets, double quotes, and trims whitespace
            String cleanedRoles = rolesHeader.replaceAll("[\\[\\]\"]", "").trim();
            
            List<SimpleGrantedAuthority> authorities = Arrays.stream(cleanedRoles.split(","))
                    .map(String::trim)
                    .filter(role -> !role.isEmpty())
                    // Spring Security requires ROLE_ prefix for hasRole() checks
                    .map(role -> role.toUpperCase().startsWith("ROLE_") ? 
                                 role.toUpperCase() : "ROLE_" + role.toUpperCase())
                    .map(SimpleGrantedAuthority::new)
                    .toList();

            UsernamePasswordAuthenticationToken auth = 
                    new UsernamePasswordAuthenticationToken(email, null, authorities);
            
            SecurityContextHolder.getContext().setAuthentication(auth);
            
            // Console log to verify exactly what is loaded into the Farm Service context
            System.out.println("FARM AUTH LOADED: " + email + " with roles " + authorities);
        }

        filterChain.doFilter(request, response);
    }
}