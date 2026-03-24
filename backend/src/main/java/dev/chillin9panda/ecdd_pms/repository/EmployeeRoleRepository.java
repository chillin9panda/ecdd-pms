package dev.chillin9panda.ecdd_pms.repository;

import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import dev.chillin9panda.ecdd_pms.model.EmployeeRole;

/**
 * EmployeeRoleRepository
 */
@Repository
public interface EmployeeRoleRepository extends JpaRepository<EmployeeRole, UUID> {
  boolean existsByNameAndIsActive(String name, boolean isActive);

  Optional<EmployeeRole> findByIdAndIsActive(UUID id, boolean isActive);
}
