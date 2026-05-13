package com.cts.foodchainx.reporting_notification_service.controller;

import com.cts.foodchainx.aspect.Auditable;
import com.cts.foodchainx.dto.report.ReportResponseDto;
import com.cts.foodchainx.reporting_notification_service.service.ReportService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
@Slf4j
public class ReportController {

    private final ReportService reportService;

    /**
     * Added @Auditable to track report generation.
     * Added @PreAuthorize to ensure only roles with elevated privileges can see dashboards.
     */
    @GetMapping("/performance")
    @Auditable(action = "GENERATE_PERFORMANCE_REPORT", resource = "REPORT_MODULE")
    @PreAuthorize("hasAnyRole('ADMIN', 'REGULATOR')")
    public ResponseEntity<ReportResponseDto> getPerformanceDashboard(
            @RequestParam(defaultValue = "FARM") String scope) {
        
        log.info("Generating global performance report for scope: {}", scope);
        return ResponseEntity.ok(reportService.generateScopedPerformance(scope));
    }
}