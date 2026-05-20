package dev.chillin9panda.ecdd_pms.repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import dev.chillin9panda.ecdd_pms.model.Project;
import dev.chillin9panda.ecdd_pms.model.Task;
import dev.chillin9panda.ecdd_pms.model.AssignedTeam;
import dev.chillin9panda.ecdd_pms.model.Team;

/**
 * AssignedTeamRepository
 */
@Repository
public interface AssignedTeamRepository extends JpaRepository<AssignedTeam, UUID> {
  boolean existsByTeamAndProjectAndIsRemoved(Team team, Project project, boolean isRemoved);

  Optional<AssignedTeam> findByIdAndIsRemoved(UUID id, boolean isRemoved);

  Page<AssignedTeam> findAllByProject(Project project, Pageable pageable);

  List<AssignedTeam> findAllByProject(Project project);

  List<AssignedTeam> findAllByProjectAndIsRemoved(Project project, boolean isRemoved);

  Page<AssignedTeam> findAllByTask(Task task, Pageable pageable);

  List<AssignedTeam> findAllByTeamAndIsRemoved(Team team, boolean isRemoved);

  Page<AssignedTeam> findAllByTeamAndIsRemovedAndProject_IsCompleteAndProject_IsDeletedAndProject_StartDateBeforeAndProject_StartDateIsNotNull(
      Team team, boolean isRemoved, boolean isComplete, boolean isDeleted, LocalDateTime before, Pageable pageable);

  Page<AssignedTeam> findAllByTeamAndIsRemovedAndTask_IsCompleteAndTask_IsDeletedAndTask_StartDateBeforeAndTask_StartDateIsNotNull(
      Team team, boolean isRemoved, boolean isComplete, boolean isDeleted, LocalDateTime before, Pageable pageable);
}
