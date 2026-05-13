package com.cts.foodchainx.iam_service.controller;

import com.cts.foodchainx.dto.user.UserResponse;
import com.cts.foodchainx.iam_service.model.User;
import com.cts.foodchainx.iam_service.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserRepository userRepository;

    @GetMapping("/{email}")
    public UserResponse getUserByEmail(@PathVariable String email) {
        User user = userRepository.findByEmailIgnoreCase(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
        return new UserResponse(
            user.getUserId(),
            user.getName(),
            user.getRole(),
            user.getEmail(),
            user.getPhone(),
            user.getStatus()
        );
    }
}