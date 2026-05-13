package com.cts.foodchainx.dto.notification;

import java.util.UUID;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NotificationRequestDTO {
    private UUID entityId;
    private String message;
    private String category;
    private UUID userId;
}