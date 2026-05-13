package com.cts.foodchainx.dto.farm;

import java.util.UUID;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class FarmResponseDto {

    private UUID farmId;
    private String name;
    private String location;
    private String certificationStatus;

    /**
     * The UUID of the farmer (user) who owns this farm.
     * Exposed so the frontend can send cross-user notifications without
     * requiring a separate IAM lookup.
     */
    private UUID farmerId;
}
