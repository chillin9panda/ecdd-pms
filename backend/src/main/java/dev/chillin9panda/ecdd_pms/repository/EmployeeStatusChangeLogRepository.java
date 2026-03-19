package dev.chillin9panda.ecdd_pms.repository;

import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import dev.chillin9panda.ecdd_pms.model.EmployeeStatusChangeLog;

/**
 * EmployeeStatusChangeLogRepository
 */
@Repository
public interface EmployeeStatusChangeLogRepository extends JpaRepository<EmployeeStatusChangeLog, UUID> {
  Page<EmployeeStatusChangeLog> findAllByEmployee_Id(UUID employeeId, Pageable pageable);
}
