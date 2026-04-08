package dev.chillin9panda.ecdd_pms.repository;

import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import dev.chillin9panda.ecdd_pms.model.Project;
import dev.chillin9panda.ecdd_pms.model.ProjectTimeChangeLog;

/**
 * ProjectTimeChangeLogRepository
 */
@Repository
public interface ProjectTimeChangeLogRepository extends JpaRepository<ProjectTimeChangeLog, UUID> {
  Page<ProjectTimeChangeLog> findAllByProject(Project project, Pageable pageable);
}
