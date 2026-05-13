package com.cts.foodchainx.iam_service.controller;

import com.cts.foodchainx.dto.audit.AuditLogResponse;
import com.cts.foodchainx.dto.user.UserResponse;
import com.cts.foodchainx.dto.user.UserStatusUpdateRequest;
import com.cts.foodchainx.iam_service.model.User;
import com.cts.foodchainx.iam_service.repository.UserRepository;
import com.cts.foodchainx.iam_service.service.AuditLogService;
import com.cts.foodchainx.iam_service.service.AuthService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;

/**
 * Administrative controller for the IAM module.
 */
@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@Tag(name = "2. Admin Management", description = "High-privileged tasks for ADMIN and REGULATOR roles")
@SecurityRequirement(name = "Bearer Authentication")
public class AdminController {

    private final AuthService userService;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;

    @Operation(summary = "List All Users")
    @GetMapping("/users")
    @PreAuthorize("hasRole('ADMIN') or hasRole('REGULATOR')")
    public List<UserResponse> listUsers() {
        return userService.listUsers();
    }

    /**
     * Updates the status of a specific user.
     * * FIX: We use @AuthenticationPrincipal User actor directly.
     * The GatewayHeaderFilter has already loaded this user from the DB.
     */
    @Operation(summary = "Update User Status")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Status updated and logged"),
        @ApiResponse(responseCode = "404", description = "User ID not found")
    })
    @PatchMapping("/users/{userId}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public UserResponse updateStatus(@PathVariable UUID userId,
                                     @Valid @RequestBody UserStatusUpdateRequest req,
                                     @AuthenticationPrincipal User actor) {
        
        // 1. Find the target user to update
        var userToUpdate = userRepository.findById(userId)
                .orElseThrow(() -> new jakarta.persistence.EntityNotFoundException("User not found"));
        
        // 2. Perform the update
        userToUpdate.setStatus(req.status());
        userToUpdate = userRepository.save(userToUpdate);

        // 3. Log the action using the injected 'actor'
        // We removed the findByEmailIgnoreCase(email) call because 'actor' IS that user.
        Objects.requireNonNull(actor, "Authenticated actor must not be null");
        auditLogService.log(actor, "UPDATE_USER_STATUS", "users/" + userToUpdate.getUserId());

        return new UserResponse(
                userToUpdate.getUserId(), userToUpdate.getName(), userToUpdate.getRole(),
                userToUpdate.getEmail(), userToUpdate.getPhone(), userToUpdate.getStatus()
        );
    }

    @Operation(summary = "Fetch Global Audit Logs")
    @GetMapping("/audit-logs")
    @PreAuthorize("hasRole('ADMIN') or hasRole('REGULATOR')")
    public List<AuditLogResponse> allAuditLogs() {
        return auditLogService.getAllLogs();
    }

    @Operation(summary = "Get Reports")
    @GetMapping("/reports")
    @PreAuthorize("hasRole('ADMIN') or hasRole('REGULATOR')")
    public List<Map<String, Object>> getReports() {
        // Mock data
        return List.of(
            Map.of("id", 1, "title", "Monthly Sales Report", "date", "2023-10-01"),
            Map.of("id", 2, "title", "Compliance Report", "date", "2023-10-15")
        );
    }

    @GetMapping("/health")
    public Map<String, String> getHealth() {
        return Map.of("status", "UP");
    }
}