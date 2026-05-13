package com.cts.foodchainx.iam_service.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import com.cts.foodchainx.iam_service.repository.UserRepository;

import java.io.IOException;
import java.util.Arrays;
import java.util.List;

@Component
@RequiredArgsConstructor
public class GatewayHeaderFilter extends OncePerRequestFilter {

    private final UserRepository userRepository;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        String email = request.getHeader("X-User-Email");
        String rolesHeader = request.getHeader("X-User-Roles");

        // DEBUG: First check if headers are even reaching the microservice
        System.out.println("=== IAM GatewayHeaderFilter Debug ===");
        System.out.println("Email header: " + email);
        System.out.println("Roles header (raw): " + rolesHeader);

        if (email != null && rolesHeader != null) {
            try {
                // 1. CLEAN THE STRING: Remove [ ] " and whitespace
                String cleanedRoles = rolesHeader.replaceAll("[\\[\\]\"]", "").trim();
                System.out.println("Cleaned roles: " + cleanedRoles);
                
                // 2. CONVERT TO AUTHORITIES
                List<SimpleGrantedAuthority> authorities = Arrays.stream(cleanedRoles.split(","))
                        .map(String::trim)
                        .filter(role -> !role.isEmpty())
                        .map(role -> {
                            // Normalize role prefix for .hasRole("ADMIN")
                            String normalized = role.startsWith("ROLE_") ? role : "ROLE_" + role;
                            System.out.println("Adding authority: " + normalized);
                            return new SimpleGrantedAuthority(normalized);
                        })
                        .toList();

                // 3. SET SECURITY CONTEXT
                userRepository.findByEmailIgnoreCase(email).ifPresentOrElse(user -> {
                    UsernamePasswordAuthenticationToken auth = 
                        new UsernamePasswordAuthenticationToken(user, null, authorities);
                    SecurityContextHolder.getContext().setAuthentication(auth);

                    System.out.println("✓ Security context set for user: " + email);
                    System.out.println("✓ Authorities in context: " + authorities);
                }, () -> {
                    System.out.println("✗ User not found in database: " + email);
                });
            } catch (Exception e) {
                System.out.println("✗ Error in GatewayHeaderFilter: " + e.getMessage());
                e.printStackTrace();
            }
        } else {
            System.out.println("✗ Missing headers - Email: " + (email != null) + ", Roles: " + (rolesHeader != null));
        }

        filterChain.doFilter(request, response);
    }
}