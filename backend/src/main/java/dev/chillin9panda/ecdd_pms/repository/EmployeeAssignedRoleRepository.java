package dev.chillin9panda.ecdd_pms.repository;

import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import dev.chillin9panda.ecdd_pms.model.EmployeeAssignedRole;

/**
 * EmployeeAssignedRoleRepository
 */
@Repository
public interface EmployeeAssignedRoleRepository extends JpaRepository<EmployeeAssignedRole, UUID> {
  Optional<EmployeeAssignedRole> findByIdAndIsDeleted(UUID id, boolean isDeleted);

  Page<EmployeeAssignedRole> findByEmployee_IdAndIsDeleted(
      UUID employeeId, boolean isDeleted, Pageable pageable);
}
