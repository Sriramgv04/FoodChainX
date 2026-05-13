package com.cts.foodchainx.inventory_sale.config;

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
 * Filter that reads X-User-Email and X-User-Roles headers set by the API Gateway.
 * Sets the Spring Security authentication context so that:
 *   - @PreAuthorize works with gateway-forwarded roles
 *   - InventoryAuditAspect can read the user email from the request header
 *
 * When no gateway headers are present (direct calls), this filter is a no-op
 * and the JwtAuthenticationFilter handles auth instead.
 */
@Component
public class GatewayHeaderFilter extends OncePerRequestFilter {

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        String email = request.getHeader("X-User-Email");
        String rolesHeader = request.getHeader("X-User-Roles");

        if (email != null && rolesHeader != null) {
            // Clean string: removes [ ] " and extra spaces
            String cleanedRoles = rolesHeader.replaceAll("[\\[\\]\"]", "").trim();

            List<SimpleGrantedAuthority> authorities = Arrays.stream(cleanedRoles.split(","))
                    .map(String::trim)
                    .filter(role -> !role.isEmpty())
                    .map(role -> role.startsWith("ROLE_") ? role : "ROLE_" + role)
                    .map(SimpleGrantedAuthority::new)
                    .toList();

            // Set the principal as a String (email) since we don't have the User DB here
            UsernamePasswordAuthenticationToken auth =
                    new UsernamePasswordAuthenticationToken(email, null, authorities);

            SecurityContextHolder.getContext().setAuthentication(auth);
        }

        filterChain.doFilter(request, response);
    }
}
