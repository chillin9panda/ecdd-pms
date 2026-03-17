package dev.chillin9panda.ecdd_pms.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import dev.chillin9panda.ecdd_pms.model.AssignedRole;

/**
 * AssignedRoleRepository
 */
@Repository
public interface AssignedRoleRepository extends JpaRepository<AssignedRole, UUID> {
  boolean existsByIsDeletedAndUser_UsernameAndRole_name(boolean isDeleted, String username, String name);

  List<AssignedRole> findAllByUser_IdAndIsDeleted(UUID userId, boolean isDeleted);
}
