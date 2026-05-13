package com.cts.foodchainx.reporting_notification_service.controller;

import org.springframework.cloud.client.discovery.DiscoveryClient;
import org.springframework.cloud.client.ServiceInstance;
import com.cts.foodchainx.dto.report.ReportResponseDto;
import com.cts.foodchainx.reporting_notification_service.service.ReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminInternalController {

    private final ReportService reportService;
    private final DiscoveryClient discoveryClient;

    @GetMapping("/reports")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<ReportResponseDto>> getAllReports() {
        List<ReportResponseDto> reports = reportService.getAllGeneratedReports();
        return ResponseEntity.ok(reports);
    }

    @GetMapping("/health")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Map<String, Object>>> getSystemHealth() {
        try {
            // 1. Get all registered service names from Eureka
            List<String> services = discoveryClient.getServices();

            List<Map<String, Object>> healthReport = services.stream()
                .map(serviceName -> {
                    try {
                        // 2. Fetch instances for each service name
                        List<ServiceInstance> instances = discoveryClient.getInstances(serviceName);
                        
                        boolean isUp = !instances.isEmpty();
                        
                        Map<String, Object> statusMap = new HashMap<>();
                        statusMap.put("serviceName", serviceName.toUpperCase());
                        statusMap.put("status", isUp ? "UP" : "DOWN");
                        statusMap.put("instances", instances.size());
                        
                        // 3. Grab the port of the first instance if it exists
                        statusMap.put("port", isUp ? instances.get(0).getPort() : 0);
                        
                        return statusMap;
                    } catch (Exception e) {
                        // Handle individual service lookup failures gracefully
                        Map<String, Object> errorStatus = new HashMap<>();
                        errorStatus.put("serviceName", serviceName.toUpperCase());
                        errorStatus.put("status", "ERROR");
                        errorStatus.put("instances", 0);
                        errorStatus.put("port", 0);
                        return errorStatus;
                    }
                })
                .toList();

            return ResponseEntity.ok(healthReport);
        } catch (Exception e) {
            // Return empty list if Eureka is unavailable
            return ResponseEntity.ok(List.of());
        }
    }
}