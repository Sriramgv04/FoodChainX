package com.cts.foodchainx.dto.user;

import java.util.UUID;

import com.cts.foodchainx.enums.Role;
import com.cts.foodchainx.enums.UserStatus;

public record UserResponse(
        UUID userId,
        String name,
        Role role,
        String email,
        String phone,
        UserStatus status
) {}