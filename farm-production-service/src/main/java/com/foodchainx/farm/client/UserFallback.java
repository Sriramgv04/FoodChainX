package com.foodchainx.farm.client;

import java.util.UUID;

import org.springframework.stereotype.Component;

import com.cts.foodchainx.dto.user.UserDTO;

import lombok.extern.slf4j.Slf4j;

@Component
@Slf4j
public class UserFallback implements UserClient {

    @Override
    public UUID getUserIdByEmail(String email) {
        log.error("User Service is DOWN. Cannot resolve ID for email: {}", email);
        throw new IllegalStateException("User Service is currently unavailable.");
    }

    @Override
    public UserDTO getUserByEmail(String email) {
        log.error("User Service is DOWN. Cannot resolve DTO for email: {}", email);
        throw new IllegalStateException("User Service is currently unavailable.");
    }
}