package dev.chillin9panda.ecdd_pms.repository;

import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import dev.chillin9panda.ecdd_pms.model.Task;
import dev.chillin9panda.ecdd_pms.model.TaskPriority;
import dev.chillin9panda.ecdd_pms.model.TaskPriorityChangeLog;

/**
 * TaskPriorityChangeLogRepository
 */
@Repository
public interface TaskPriorityChangeLogRepository extends JpaRepository<TaskPriorityChangeLog, UUID> {
  Page<TaskPriorityChangeLog> findAllByTask(Task task, Pageable pageable);
}
