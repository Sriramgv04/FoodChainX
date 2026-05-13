package com.cts.foodchainx.reporting_notification_service.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity 
public class SecurityConfig {

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http, GatewayHeaderFilter gatewayFilter) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/reports/**").hasAnyRole("ADMIN", "REGULATOR")
                .requestMatchers("/api/notifications/**").authenticated()
                .anyRequest().permitAll()
            )
            // Add your custom gateway filter here!
            .addFilterBefore(gatewayFilter, org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter.class);
        
        return http.build();
    }
            
            /* TEMPORARILY DISABLED: 
               Re-enable this once the IAM service is ready and 
               the issuer-uri is configured in application.properties.
            */
            // .oauth2ResourceServer(oauth2 -> oauth2.jwt(jwt -> {}));
}