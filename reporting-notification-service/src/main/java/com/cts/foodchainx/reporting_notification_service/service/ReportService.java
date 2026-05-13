package com.cts.foodchainx.reporting_notification_service.service;

import com.cts.foodchainx.dto.report.ReportResponseDto; // Fixed Import

import java.util.List;

public interface ReportService {
    /**
     * Generates a real-time performance dashboard for a specific supply chain scope.
     */
    ReportResponseDto generateScopedPerformance(String scope); // Fixed Return Type

    List<ReportResponseDto> getAllGeneratedReports();

    /**
     * Archives current metrics into the utility database for historical tracking.
     */
    void archiveDailyReports();
}