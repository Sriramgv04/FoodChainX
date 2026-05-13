package com.foodchainx.farm.client;

import java.util.UUID;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

import com.cts.foodchainx.dto.user.UserDTO;

@FeignClient(
    name = "iam-service", 
    contextId = "farmUserClient", // Unique ID for this client
    fallback = UserFallback.class
) 
public interface UserClient {

    @GetMapping("/api/internal/users/id/{email}")
    UUID getUserIdByEmail(@PathVariable("email") String email);

    @GetMapping("/api/internal/users/dto")
    UserDTO getUserByEmail(@RequestParam("email") String email);
}
