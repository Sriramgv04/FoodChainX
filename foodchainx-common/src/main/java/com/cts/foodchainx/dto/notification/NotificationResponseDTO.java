package com.cts.foodchainx.dto.notification;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NotificationResponseDTO {
    private UUID notificationId;
    private UUID entityId;
    private UUID userId;
    private String message;
    private String category;
    private String status;
    private LocalDateTime createdDate;
}