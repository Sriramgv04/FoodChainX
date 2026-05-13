package com.foodchainx.regulatory.client;

import java.util.Map;
import java.util.UUID;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

import com.cts.foodchainx.config.SharedFeignConfig;
import com.cts.foodchainx.dto.user.UserDTO;

@FeignClient(name = "iam-service", configuration = SharedFeignConfig.class)
public interface IAMServiceClient {

    // Matches @GetMapping("/id/{email}") in InternalUserController
    @GetMapping("/api/internal/users/id/{email}")
    UUID getUserIdByEmail(@PathVariable("email") String email);

    // Matches @GetMapping("/dto") in InternalUserController
    @GetMapping("/api/internal/users/dto")
    UserDTO getUserByEmailInternal(@RequestParam("email") String email);

    @GetMapping("/api/internal/users/{userId}/details")
    Map<String, String> getUserDetails(@PathVariable("userId") UUID userId);
}
