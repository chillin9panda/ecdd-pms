package dev.chillin9panda.ecdd_pms.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import dev.chillin9panda.ecdd_pms.model.Role;

/**
 * RoleRepository
 */
@Repository
public interface RoleRepository extends JpaRepository<Role, UUID> {
  boolean existsByName(String name);

  Optional<Role> findByNameAndIsActive(String name, boolean isActive);

  Optional<Role> findByIdAndIsActive(UUID id, boolean isActive);

  List<Role> findAllByIsActive(boolean isActive);
}
