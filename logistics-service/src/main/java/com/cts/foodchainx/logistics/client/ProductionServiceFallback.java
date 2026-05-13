package com.cts.foodchainx.logistics.client;

import com.cts.foodchainx.dto.batch.BatchDetailResponseDto;
import com.cts.foodchainx.dto.batch.BatchRequestDto;
import com.cts.foodchainx.dto.batch.BatchResponseDto;
import org.springframework.stereotype.Component;
import java.util.ArrayList;
import java.util.Map;
import java.util.UUID;

/**
 * Fallback implementation for the {@link ProductionServiceClient}.
 * <p>
 * This class provides default "fail-safe" responses when the Production Microservice 
 * is unavailable or experiencing latency. It prevents cascading failures within the 
 * Logistics service by returning non-null, dummy data objects that allow the 
 * business logic to degrade gracefully rather than throwing exceptions.
 * </p>
 */
@Component
public class ProductionServiceFallback implements ProductionServiceClient {

    /**
     * Provides a default response for batch detail retrieval when the service is down.
     * <p>
     * Returns a {@link BatchDetailResponseDto} populated with "SERVICE_DOWN" status 
     * and zeroed-out numerical values. This ensures that downstream warehouse 
     * calculations (e.g., stock addition) do not encounter {@link NullPointerException}.
     * </p>
     *
     * @param batchId The unique identifier of the batch that was requested.
     * @return A placeholder {@link BatchDetailResponseDto} indicating service unavailability.
     */
    @Override
    public BatchDetailResponseDto getBatchDetails(UUID batchId) {
        // Safe dummy data to prevent NullPointerExceptions in Service logic
        return new BatchDetailResponseDto(
            batchId, 
            "UNKNOWN", 
            0.0, 
            "SERVICE_DOWN", 
            new ArrayList<>(), 
            "N/A", 
            "N/A"
        );
    }

    /**
     * Provides a failure notification response when a batch creation request fails.
     * <p>
     * Returns a {@link BatchResponseDto} with a null ID and a "FAILED" status, 
     * allowing the calling service to handle the rejected creation attempt 
     * without breaking the execution flow.
     * </p>
     *
     * @param requestDto The original batch creation request data.
     * @return A {@link BatchResponseDto} containing a "FAILED" status indicator.
     */
    @Override
    public BatchResponseDto createBatch(BatchRequestDto requestDto) {
        return new BatchResponseDto(null, requestDto.getCropType(), "FAILED", null, null, null);
    }

    @Override
    public java.util.List<BatchDetailResponseDto> getAvailableBatches() {
        return new ArrayList<>();
    }

    @Override
    public UUID getBatchIdByAlias(String alias) {
        // TODO Auto-generated method stub
        throw new UnsupportedOperationException("Unimplemented method 'getBatchIdByAlias'");
    }

    @Override
    public Map getAliasByBatchId(UUID batchId) {
        // TODO Auto-generated method stub
        throw new UnsupportedOperationException("Unimplemented method 'getAliasByBatchId'");
    }
}