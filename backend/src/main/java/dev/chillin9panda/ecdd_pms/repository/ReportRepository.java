package dev.chillin9panda.ecdd_pms.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import dev.chillin9panda.ecdd_pms.model.Report;

/**
 * ReportRepository
 */
@Repository
public interface ReportRepository extends JpaRepository<Report, UUID> {
}
