package dev.chillin9panda.ecdd_pms.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import dev.chillin9panda.ecdd_pms.model.TaskStatus;

/**
 * TaskStatusRepository
 */
@Repository
public interface TaskStatusRepository extends JpaRepository<TaskStatus, UUID> {
  boolean existsByNameAndIsDeleted(String name, boolean isDeleted);

  Optional<TaskStatus> findByIdAndIsDeleted(UUID id, boolean isDeleted);

  Page<TaskStatus> findAllByIsDeleted(boolean isDeleted, Pageable pageable);

  List<TaskStatus> findAllByIsDeleted(boolean isDeleted);
}
