package dev.chillin9panda.ecdd_pms.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import dev.chillin9panda.ecdd_pms.model.AssignedRole;
import dev.chillin9panda.ecdd_pms.model.Role;
import dev.chillin9panda.ecdd_pms.model.User;

/**
 * AssignedRoleRepository
 */
@Repository
public interface AssignedRoleRepository extends JpaRepository<AssignedRole, UUID> {
  boolean existsByIsDeletedAndUser_UsernameAndRole_name(boolean isDeleted, String username, String name);

  boolean existsByUserAndRoleAndIsDeleted(User user, Role role, boolean isDeleted);

  List<AssignedRole> findAllByUser_IdAndIsDeleted(UUID userId, boolean isDeleted);

  Optional<AssignedRole> findByUserAndRoleAndIsDeleted(User user, Role role, boolean isDeleted);

  Page<AssignedRole> findByUserAndIsDeleted(User user, boolean isDeleted, Pageable pageable);
}
