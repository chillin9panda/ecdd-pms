package dev.chillin9panda.ecdd_pms.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import dev.chillin9panda.ecdd_pms.model.Employee;
import dev.chillin9panda.ecdd_pms.model.User;

/**
 * UserRepository
 */
@Repository
public interface UserRepository extends JpaRepository<User, UUID> {
  boolean existsByUsername(String username);

  boolean existsByEmployeeAndIsDeleted(Employee employee, boolean isDeleted);

  Optional<User> findByUsernameAndIsDeleted(String username, boolean isDeleted);

  Optional<User> findByIdAndIsDeleted(UUID id, boolean isDeleted);

  Page<User> findByIsDeleted(boolean isDeleted, Pageable pageable);

  Optional<User> findByEmployeeAndIsDeleted(Employee employee, boolean isDeleted);

  List<User> findByUsernameStartingWith(String baseUsername);
}
