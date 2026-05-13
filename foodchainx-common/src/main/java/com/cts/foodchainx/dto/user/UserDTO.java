package com.cts.foodchainx.dto.user;

import java.util.UUID;

import com.cts.foodchainx.enums.Role;
import com.cts.foodchainx.enums.UserStatus;

public record UserDTO(
        UUID userId,
        String name,
        String email,
        Role role,
        UserStatus status
) {}