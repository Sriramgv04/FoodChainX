package com.foodchainx.farm.client;

import java.util.Map;
import java.util.UUID;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "iam-service", contextId = "farm-iam-client")
public interface IamClient {
    @GetMapping("/api/internal/users/{userId}/details")
    Map<String, String> getUserDetails(@PathVariable("userId") UUID userId);
}
