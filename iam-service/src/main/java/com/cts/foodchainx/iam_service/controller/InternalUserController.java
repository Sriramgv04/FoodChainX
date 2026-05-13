package com.cts.foodchainx.iam_service.controller;

import com.cts.foodchainx.dto.user.UserDTO;
import com.cts.foodchainx.enums.Role;
import com.cts.foodchainx.iam_service.model.User;
import com.cts.foodchainx.iam_service.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/internal/users") // Path matches the Farm Service Feign request
@RequiredArgsConstructor
public class InternalUserController {

    private final UserRepository userRepository;

    /**
     * Finds a User's UUID based on their email.
     * Farm-Service calls this to verify the owner exists.
     */
    @GetMapping("/id/{email}")
    public UUID getUserIdByEmail(@PathVariable String email) {
        return userRepository.findByEmailIgnoreCase(email)
                .map(User::getUserId)
                .orElseThrow(() -> new RuntimeException("User not found with email: " + email));
    }

    /**
     * Finds the full UserDTO based on email.
     * Needed for the full user profile lookup in the Harvest process.
     */
    @GetMapping("/dto")
    public UserDTO getUserByEmailInternal(@RequestParam("email") String email) {
        return userRepository.findByEmailIgnoreCase(email)
                .map(user -> new UserDTO(
                    user.getUserId(),
                    user.getName(),
                    user.getEmail(),
                    user.getRole(),
                    user.getStatus()
                ))
                .orElseThrow(() -> new RuntimeException("User not found: " + email));
    }

    /**
     * Returns name, email and role for a specific user UUID.
     * Used by the frontend to resolve a UUID to display info.
     */
    @GetMapping("/{userId}/details")
    public Map<String, String> getUserDetails(@PathVariable UUID userId) {
        return userRepository.findById(userId)
                .map(user -> Map.of(
                    "name", user.getName(),
                    "email", user.getEmail(),
                    "role", user.getRole().toString()
                ))
                .orElseThrow(() -> new RuntimeException("User details not found for ID: " + userId));
    }

    /**
     * Returns all users with the given role.
     * Used by the frontend to fan-out notifications to every REGULATOR
     * when a farmer submits a farm or batch for review.
     */
    @GetMapping("/by-role/{role}")
    public List<UserDTO> getUsersByRole(@PathVariable String role) {
        return userRepository.findByRole(Role.valueOf(role.toUpperCase()))
                .stream()
                .map(user -> new UserDTO(
                    user.getUserId(),
                    user.getName(),
                    user.getEmail(),
                    user.getRole(),
                    user.getStatus()
                ))
                .collect(Collectors.toList());
    }
}
