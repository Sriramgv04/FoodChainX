package com.foodchainx.farm.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.cts.foodchainx.enums.QualityStatus;
import com.foodchainx.farm.model.Production;

@Repository
public interface ProductionRepository extends JpaRepository<Production, UUID> {

    // This matches: private UUID farmId in your Production Entity
    List<Production> findByFarmIdOrderByProductionIdDesc(UUID farmId);

    List<Production> findByQualityStatusOrderByProductionIdDesc(QualityStatus status);

    Optional<Production> findByTrackingAlias(String trackingAlias);
}
