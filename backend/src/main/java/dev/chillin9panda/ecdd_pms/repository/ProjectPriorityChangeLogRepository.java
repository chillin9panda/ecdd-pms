package dev.chillin9panda.ecdd_pms.repository;

import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import dev.chillin9panda.ecdd_pms.model.Project;
import dev.chillin9panda.ecdd_pms.model.ProjectPriorityChangeLog;

/**
 * ProjectPriorityChangeLogRepository
 */
@Repository
public interface ProjectPriorityChangeLogRepository extends JpaRepository<ProjectPriorityChangeLog, UUID> {
  Page<ProjectPriorityChangeLog> findAllByProject(Project project, Pageable pageable);
}
