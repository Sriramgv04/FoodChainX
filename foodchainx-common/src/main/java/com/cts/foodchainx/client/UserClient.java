package com.cts.foodchainx.client;

import java.util.UUID;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import com.cts.foodchainx.dto.user.UserDTO;

/**
 * Shared Client to communicate with the IAM (Identity & Access Management) service.
 * "iam-service" must match the spring.application.name in Eureka.
 */
@FeignClient(name = "iam-service", path = "/api/users")
public interface UserClient {

    @GetMapping("/{email}")
    UserDTO getUserByEmail(@PathVariable("email") String email);

    @GetMapping("/exists/{id}")
    Boolean checkUserExists(@PathVariable("id") UUID id);
}
