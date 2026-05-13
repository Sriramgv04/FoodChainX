package com.foodchainx.farm.config;

import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final GatewayHeaderFilter gatewayHeaderFilter;

   @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) { // Added throws Exception
        http
            .csrf(AbstractHttpConfigurer::disable)
            .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                // 1. Public / Infrastructure
                .requestMatchers("/v3/api-docs/**", "/swagger-ui/**").permitAll()
                
                // 2. Internal Service-to-Service (Permit these so Feign works)
                .requestMatchers("/api/farm/internal/**").permitAll() 

                .requestMatchers("/api/farm/stats").permitAll()
                
                // FIX: Allow Internal Production lookups (for crop-type)
                .requestMatchers("/api/farm/production/internal/**").permitAll()
                
                // FIX: Allow Internal Quality Checks (for latest quality info)
                .requestMatchers("/api/farm/quality-checks/latest/**").permitAll()

                // 3. Regular Production & Quality (Requires role for UI actions)
                .requestMatchers("/api/farm/quality-checks/**").authenticated()
                .requestMatchers("/api/farm/production/**").authenticated()
                
                // 4. Everything else
                .anyRequest().authenticated()
            )
            .addFilterBefore(gatewayHeaderFilter, UsernamePasswordAuthenticationFilter.class);
            
        return http.build();
    }
}