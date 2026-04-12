package dev.chillin9panda.ecdd_pms.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import dev.chillin9panda.ecdd_pms.exception.DuplicateEntryException;
import dev.chillin9panda.ecdd_pms.model.ProjectAssignedTeam;
import dev.chillin9panda.ecdd_pms.model.Team;
import dev.chillin9panda.ecdd_pms.repository.EmployeeRepository;
import dev.chillin9panda.ecdd_pms.repository.ProjectAssignedTeamRepository;
import dev.chillin9panda.ecdd_pms.repository.ProjectRepository;
import dev.chillin9panda.ecdd_pms.repository.TeamRepository;
import dev.chillin9panda.ecdd_pms.request.ProjectAssignedTeamRequest;
import dev.chillin9panda.ecdd_pms.response.ProjectAssignedTeamResponse;
import dev.chillin9panda.ecdd_pms.util.SecurityUtil;
import jakarta.persistence.EntityNotFoundException;
import jakarta.transaction.Transactional;

/**
 * ProjectAssignedTeamService
 */
@Service
public class ProjectAssignedTeamService {
  private final ProjectAssignedTeamRepository projectAssignedTeamRepository;
  private final ProjectRepository projectRepository;
  private final SecurityUtil securityUtil;
  private final TeamRepository teamRepository;

  public ProjectAssignedTeamService(
      EmployeeRepository employeeRepository,
      ProjectAssignedTeamRepository projectAssignedTeamRepository,
      ProjectRepository projectRepository,
      SecurityUtil securityUtil,
      TeamRepository teamRepository) {
    this.projectAssignedTeamRepository = projectAssignedTeamRepository;
    this.projectRepository = projectRepository;
    this.securityUtil = securityUtil;
    this.teamRepository = teamRepository;
  }

  public Map<String, String> assignTeam(ProjectAssignedTeamRequest.AssignTeam request) {
    var team = teamRepository.findByIdAndIsDeleted(request.teamId(), false)
        .orElseThrow(() -> new EntityNotFoundException("Team not found"));

    var project = projectRepository.findByIdAndIsDeleted(request.projectId(), false)
        .orElseThrow(() -> new EntityNotFoundException("Project not found"));

    if (project.isComplete()) {
      throw new IllegalStateException("Cannot assign a team to a completed project");
    }

    if (projectAssignedTeamRepository.existsByTeamAndProjectAndIsRemoved(team, project, false)) {
      throw new DuplicateEntryException("This team already assigned to this project");
    }

    projectAssignedTeamRepository.save(
        new ProjectAssignedTeam(
            project,
            team,
            securityUtil.getLoggedInUser()));
    return Map.of("message", "Team " + team.getName() + "assigned to project " + project.getName());
  }

  public Map<String, String> removeTeam(UUID projectAssignedTeamId) {
    var projectAssignedTeam = projectAssignedTeamRepository
        .findByIdAndIsRemoved(projectAssignedTeamId, false)
        .orElseThrow(() -> new EntityNotFoundException("Team not assigned to the project"));

    if (projectAssignedTeam.getProject().isComplete()) {
      throw new IllegalStateException("Cannot remove team from completed project");
    }

    if (projectAssignedTeam.getProject().isDeleted()) {
      throw new IllegalStateException("Project doesn't exist");
    }

    projectAssignedTeam.setRemoved(true);
    projectAssignedTeam.setRemovedBy(securityUtil.getLoggedInUser());
    projectAssignedTeam.setRemovedDate(LocalDateTime.now());

    projectAssignedTeamRepository.save(projectAssignedTeam);

    return Map.of("message", "Team removed from project");
  }

  @Transactional
  protected void onTeamDelete(Team team) {
    var assignedTeams = projectAssignedTeamRepository.findAllByTeamAndIsRemoved(team, false);
    if (assignedTeams.isEmpty()) {
      return;
    }

    for (var assignedTeam : assignedTeams) {
      assignedTeam.setRemoved(true);
      assignedTeam.setRemovedBy(securityUtil.getLoggedInUser());
      assignedTeam.setRemovedDate(LocalDateTime.now());
      projectAssignedTeamRepository.save(assignedTeam);
    }
  }

  public ProjectAssignedTeamResponse.AssignedTeams getAssignedTeams(UUID projectId, Pageable pageable) {
    var project = projectRepository.findByIdAndIsDeleted(projectId, false)
        .orElseThrow(() -> new EntityNotFoundException("project not found"));

    var projectAssignedTeams = projectAssignedTeamRepository
        .findAllByProject(project, pageable)
        .map(p -> new ProjectAssignedTeamResponse.AssignedTeam(
            p.getId(),
            List.of(
                Map.of("teamId", p.getTeam().getId().toString()),
                Map.of("teamName", p.getTeam().getName())),
            p.isRemoved(),
            p.getRemovedDate(),
            p.getAssignedDate(),
            List.of(
                Map.of("assignedById", p.getAssignedBy().getId().toString()),
                Map.of("username", p.getAssignedBy().getUsername()))));

    return new ProjectAssignedTeamResponse.AssignedTeams(
        projectAssignedTeams.getContent(),
        projectAssignedTeams.getTotalElements(),
        projectAssignedTeams.getTotalPages());
  }
}
