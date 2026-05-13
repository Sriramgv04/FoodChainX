package com.foodchainx.regulatory.repository;

import com.cts.foodchainx.enums.AuditStatus;
import com.foodchainx.regulatory.model.Audit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface AuditRepository extends JpaRepository<Audit, UUID> {
    List<Audit> findByRegulatorIdOrderByDateDesc(UUID regulatorId);
    List<Audit> findByStatusOrderByDateDesc(AuditStatus status);
    List<Audit> findByScopeOrderByDateDesc(String scope);
}