package dev.chillin9panda.ecdd_pms.repository;

import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import dev.chillin9panda.ecdd_pms.model.EmploymentTypeChangeLog;

/**
 * EmploymentTypeChangeLogRepository
 */
@Repository
public interface EmploymentTypeChangeLogRepository extends JpaRepository<EmploymentTypeChangeLog, UUID> {
  Page<EmploymentTypeChangeLog> findAllByEmployee_Id(UUID employeeId, Pageable pageable);
}
