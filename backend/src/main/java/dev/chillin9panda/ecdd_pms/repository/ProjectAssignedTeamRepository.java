package dev.chillin9panda.ecdd_pms.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import dev.chillin9panda.ecdd_pms.model.Project;
import dev.chillin9panda.ecdd_pms.model.ProjectAssignedTeam;
import dev.chillin9panda.ecdd_pms.model.Team;

/**
 * ProjectAssignedTeamRepository
 */
@Repository
public interface ProjectAssignedTeamRepository extends JpaRepository<ProjectAssignedTeam, UUID> {
  boolean existsByTeamAndProjectAndIsRemoved(Team team, Project project, boolean isRemoved);

  Optional<ProjectAssignedTeam> findByIdAndIsRemoved(UUID id, boolean isRemoved);

  Page<ProjectAssignedTeam> findAllByProject(Project project, Pageable pageable);

  List<ProjectAssignedTeam> findAllByTeamAndIsRemoved(Team team, boolean isRemoved);
}
