package dev.chillin9panda.ecdd_pms.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import dev.chillin9panda.ecdd_pms.model.Project;
import dev.chillin9panda.ecdd_pms.model.ProjectAssignedType;
import dev.chillin9panda.ecdd_pms.model.ProjectType;

/**
 * ProjectAssignedTypeRepository
 */
@Repository
public interface ProjectAssignedTypeRepository extends JpaRepository<ProjectAssignedType, UUID> {
  boolean existsByProjectAndProjectTypeAndIsRemoved(Project project, ProjectType projectType, boolean isRemoved);

  Optional<ProjectAssignedType> findByIdAndIsRemoved(UUID id, boolean isRemoved);

  List<ProjectAssignedType> findAllByProjectTypeAndIsRemoved(ProjectType projectType, boolean isRemoved);

  Page<ProjectAssignedType> findAllByProjectAndIsRemoved(Project project, boolean isRemoved, Pageable pageable);
}
