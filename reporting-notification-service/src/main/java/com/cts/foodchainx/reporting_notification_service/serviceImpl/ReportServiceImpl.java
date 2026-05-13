package com.cts.foodchainx.reporting_notification_service.serviceImpl;

import com.cts.foodchainx.dto.report.ReportResponseDto;
import com.cts.foodchainx.reporting_notification_service.client.FarmClient;
import com.cts.foodchainx.reporting_notification_service.client.LogisticsClient;
import com.cts.foodchainx.reporting_notification_service.model.Report;
import com.cts.foodchainx.reporting_notification_service.repository.ReportRepository;
import com.cts.foodchainx.reporting_notification_service.service.ReportService;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class ReportServiceImpl implements ReportService {

    private final ReportRepository reportRepository;
    private final FarmClient farmClient;
    private final LogisticsClient logisticsClient;
    private final ObjectMapper objectMapper;

    @Override
    public ReportResponseDto generateScopedPerformance(String scope) {
        log.info("Generating performance report for scope: {}", scope);
        Map<String, Object> metricsMap = new HashMap<>();

        try {
            if ("FARMER".equalsIgnoreCase(scope)) {
                // Try real service, if it fails, the catch block handles it
                metricsMap.putAll(farmClient.getProductionStats());
            } else if ("DISTRIBUTOR".equalsIgnoreCase(scope)) {
                metricsMap.putAll(logisticsClient.getLogisticsStats());
            }
        } catch (Exception e) {
            log.warn("Target service offline. Switching to Mock Data for scope: {}", scope);
            // MOCK DATA for Interim
            if ("FARMER".equalsIgnoreCase(scope)) {
                metricsMap.put("harvestQualityPassRate", "94.20%");
                metricsMap.put("totalBatchesProduced", 128);
                metricsMap.put("mode", "DEMO_MOCK");
            }
        }

        return ReportResponseDto.builder()
                .reportId(UUID.randomUUID())
                .scope(scope.toUpperCase())
                .metrics(metricsMap)
                .generatedDate(LocalDateTime.now())
                .build();
    }

    @Override
    public void archiveDailyReports() {
        // Same logic: iterate and saveToDatabase
    }

    @Override
    public List<ReportResponseDto> getAllGeneratedReports() {
        try {
            return reportRepository.findAll().stream()
                .map(this::convertToDto) // Use a method reference to keep the stream clean
                .toList();
        } catch (Exception e) {
            log.error("Error fetching reports from database", e);
            // Return empty list instead of throwing, allowing dashboard to load
            return List.of();
        }
    }

    private ReportResponseDto convertToDto(Report report) {
    Map<String, Object> metricsMap;
    try {
        // Explicitly casting readValue to help the compiler
        metricsMap = (Map<String, Object>) objectMapper.readValue(report.getMetrics(), Map.class);
    } catch (Exception e) {
        log.error("Failed to parse metrics for report {}: {}", report.getReportId(), e.getMessage());
        metricsMap = new HashMap<>();
    }

    return ReportResponseDto.builder()
            .reportId(report.getReportId())
            .scope(report.getScope())
            .metrics(metricsMap)
            .generatedDate(report.getGeneratedDate() != null 
                ? report.getGeneratedDate().atStartOfDay() 
                : LocalDateTime.now())
            .build();
}
}