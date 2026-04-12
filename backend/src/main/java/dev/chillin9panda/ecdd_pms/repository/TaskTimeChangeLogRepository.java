package dev.chillin9panda.ecdd_pms.repository;

import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import dev.chillin9panda.ecdd_pms.model.Task;
import dev.chillin9panda.ecdd_pms.model.TaskTimeChangeLog;

/**
 * TaskTimeChangeLogRepository
 */
@Repository
public interface TaskTimeChangeLogRepository extends JpaRepository<TaskTimeChangeLog, UUID> {
  Page<TaskTimeChangeLog> findAllByTask(Task task, Pageable pageable);
}
