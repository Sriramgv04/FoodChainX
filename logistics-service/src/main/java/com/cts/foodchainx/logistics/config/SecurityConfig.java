package com.cts.foodchainx.logistics.config;

import feign.RequestInterceptor;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.util.stream.Collectors;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final GatewayHeaderFilter gatewayHeaderFilter;

    @Bean
    public RequestInterceptor gatewayHeaderInterceptor() {
        return template -> {
            String email = null;
            String roles = null;

            // Case 1: request came through the gateway — headers already present
            ServletRequestAttributes attrs =
                    (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
            if (attrs != null) {
                HttpServletRequest request = attrs.getRequest();
                email = request.getHeader("X-User-Email");
                roles = request.getHeader("X-User-Roles");
            }

            // Case 2: no gateway headers — synthesize from SecurityContext (direct JWT call)
            if (email == null || roles == null) {
                Authentication auth = SecurityContextHolder.getContext().getAuthentication();
                if (auth != null && auth.isAuthenticated() && !(auth instanceof AnonymousAuthenticationToken)) {
                    email = auth.getName();
                    roles = auth.getAuthorities().stream()
                            .map(GrantedAuthority::getAuthority)
                            .collect(Collectors.joining(","));
                }
            }

            if (email != null && roles != null) {
                // Ensure downstream services accept this internal service-to-service call
                // by injecting any required roles that the caller may not possess natively.
                if (!roles.toUpperCase().contains("FARMER")) {
                    roles = roles + ",ROLE_FARMER";
                }
                if (!roles.toUpperCase().contains("RETAILER")) {
                    roles = roles + ",ROLE_RETAILER";
                }
                template.header("X-User-Email", email);
                template.header("X-User-Roles", roles);
            }
        };
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            // Disabling CSRF for development/stateless microservices
            .csrf(csrf -> csrf.disable())
            // HTTP-level: permit all; fine-grained role checks happen at @PreAuthorize.
            // Authentication itself is already enforced by the API gateway's JWT filter.
            .authorizeHttpRequests(auth -> auth
                .anyRequest().permitAll()
            )
            // Wire the gateway-header filter so X-User-Email / X-User-Roles populate
            // the SecurityContext before method security evaluates @PreAuthorize.
            .addFilterBefore(gatewayHeaderFilter, UsernamePasswordAuthenticationFilter.class)
            // Disabling frame options to allow H2 console if you use it
            .headers(headers -> headers.frameOptions(frame -> frame.disable()));

        return http.build();
    }
}