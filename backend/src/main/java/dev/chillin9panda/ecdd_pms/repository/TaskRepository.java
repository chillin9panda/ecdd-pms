package dev.chillin9panda.ecdd_pms.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import dev.chillin9panda.ecdd_pms.model.Project;
import dev.chillin9panda.ecdd_pms.model.Task;

/**
 * TaskRepository
 */
@Repository
public interface TaskRepository extends JpaRepository<Task, UUID> {
  boolean existsByProjectAndIsCompleteAndIsDeleted(
      Project project, boolean isComplete, boolean isDeleted);

  Optional<Task> findByIdAndIsDeleted(UUID id, boolean isDeleted);

  Page<Task> findAllByIsDeleted(boolean isDeleted, Pageable pageable);

  Page<Task> findAllByProject_IdAndIsDeleted(UUID projectId, boolean isDeleted, Pageable pageable);

  List<Task> findAllByProject_IdAndIsDeletedAndIsComplete(UUID projectId, boolean isDeleted, boolean isComplete);

  List<Task> findAllByProjectAndIsDeleted(Project project, boolean isDeleted);

  int countByIsCompleteAndIsDeleted(boolean isComplete, boolean isDeleted);
}
