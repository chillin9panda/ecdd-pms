package dev.chillin9panda.ecdd_pms.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import dev.chillin9panda.ecdd_pms.model.Task;
import dev.chillin9panda.ecdd_pms.model.TaskDependency;
import dev.chillin9panda.ecdd_pms.model.TaskDependency.DependencyType;

/**
 * TaskDependencyRepository
 */
@Repository
public interface TaskDependencyRepository extends JpaRepository<TaskDependency, UUID> {
  boolean existsByPredecessorTaskAndSuccessorTaskAndDependencyTypeAndIsDeleted(
      Task predecessorTask, Task successorTask, DependencyType dependencyType, boolean isDeleted);

  Optional<TaskDependency> findByIdAndIsDeleted(UUID id, boolean isDeleted);

  Page<TaskDependency> findAllByPredecessorTaskAndIsDeleted(
      Task predecessorTask, boolean isDeleted, Pageable pageable);

  Page<TaskDependency> findAllBySuccessorTaskAndIsDeleted(
      Task successorTask, boolean isDeleted, Pageable pageable);

  @Query("SELECT d FROM TaskDependency d WHERE (d.predecessorTask = :task OR d.successorTask = :task) AND d.isDeleted = false")
  List<TaskDependency> findActiveDependenciesByTask(@Param("task") Task task);
}
