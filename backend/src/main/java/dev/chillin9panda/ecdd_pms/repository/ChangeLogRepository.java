package dev.chillin9panda.ecdd_pms.repository;

import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import dev.chillin9panda.ecdd_pms.model.ChangeLog;
import dev.chillin9panda.ecdd_pms.model.Project;
import dev.chillin9panda.ecdd_pms.model.Task;

/**
 * ChangeLogRepository
 */
@Repository
public interface ChangeLogRepository extends JpaRepository<ChangeLog, UUID> {
  Page<ChangeLog> findAllByProjectAndNewTimeIsNotNull(Project project, Pageable pageable);

  Page<ChangeLog> findAllByTaskAndNewTimeIsNotNull(Task task, Pageable pageable);

  Page<ChangeLog> findAllByProjectAndNewStatusIsNotNull(Project project, Pageable pageable);

  Page<ChangeLog> findAllByTaskAndNewStatusIsNotNull(Task task, Pageable pageable);

  Page<ChangeLog> findAllByTaskAndNewPriorityIsNotNull(Task task, Pageable pageable);
}
