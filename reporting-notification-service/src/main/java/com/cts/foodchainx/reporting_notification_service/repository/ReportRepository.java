package com.cts.foodchainx.reporting_notification_service.repository;

import com.cts.foodchainx.reporting_notification_service.model.Report;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

/**
 * Repository interface for Report entities in the Microservice architecture.
 * Updated to use UUID for primary key identification.
 */
@Repository
public interface ReportRepository extends JpaRepository<Report, UUID> {

    /**
     * Retrieves a list of reports based on their scope (e.g., FARMER, DISTRIBUTOR), 
     * ignoring character casing.
     *
     * @param scope the organizational level to filter by.
     * @return a List of historical Report entities.
     */
    List<Report> findByScopeIgnoreCase(String scope);
}