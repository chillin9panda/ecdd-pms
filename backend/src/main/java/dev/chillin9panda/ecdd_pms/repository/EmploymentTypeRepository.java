package dev.chillin9panda.ecdd_pms.repository;

import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import dev.chillin9panda.ecdd_pms.model.EmploymentType;

/**
 * EmploymentTypeRepository
 */
@Repository
public interface EmploymentTypeRepository extends JpaRepository<EmploymentType, UUID> {
  boolean existsByNameAndIsActive(String name, boolean isActive);

  Optional<EmploymentType> findByIdAndIsActive(UUID id, boolean isActive);

  Page<EmploymentType> findByIsActive(boolean isActive, Pageable pageable);
}
