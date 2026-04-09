package dev.chillin9panda.ecdd_pms.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import dev.chillin9panda.ecdd_pms.model.TaskPriority;

/**
 * TaskPriorityRepository
 */
@Repository
public interface TaskPriorityRepository extends JpaRepository<TaskPriority, UUID> {
  boolean existsByNameAndIsDeleted(String name, boolean isDeleted);

  Optional<TaskPriority> findByIdAndIsDeleted(UUID id, boolean isDeleted);

  Page<TaskPriority> findAllByIsDeleted(boolean isDeleted, Pageable pageable);

  List<TaskPriority> findAllByIsDeleted(boolean isDeleted);
}
