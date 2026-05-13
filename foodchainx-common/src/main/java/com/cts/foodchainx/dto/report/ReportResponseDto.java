package com.cts.foodchainx.dto.report;

import lombok.*;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReportResponseDto {
    private UUID reportId;
    private String scope; // e.g., "FARM", "DISTRIBUTOR", "RETAILER"
    private Map<String, Object> metrics;
    private LocalDateTime generatedDate;
    private String generatedBy; 
    private String role;
}