package dev.chillin9panda.ecdd_pms.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import dev.chillin9panda.ecdd_pms.model.AssignedTeam;
import dev.chillin9panda.ecdd_pms.model.Team;
import dev.chillin9panda.ecdd_pms.repository.AssignedTeamRepository;
import dev.chillin9panda.ecdd_pms.repository.EmployeeRepository;
import dev.chillin9panda.ecdd_pms.repository.ProjectRepository;
import dev.chillin9panda.ecdd_pms.repository.TaskRepository;
import dev.chillin9panda.ecdd_pms.repository.TeamRepository;
import dev.chillin9panda.ecdd_pms.request.AssignedTeamRequest;
import dev.chillin9panda.ecdd_pms.response.AssignedTeamResponse;
import dev.chillin9panda.ecdd_pms.util.SecurityUtil;
import jakarta.persistence.EntityNotFoundException;
import jakarta.transaction.Transactional;

/**
 * AssignedTeamService
 */
@Service
public class AssignedTeamService {
  private final AssignedTeamRepository assignedTeamRepository;
  private final ProjectRepository projectRepository;
  private final SecurityUtil securityUtil;
  private final TeamRepository teamRepository;
  private final TaskRepository taskRepository;

  public AssignedTeamService(
      EmployeeRepository employeeRepository,
      AssignedTeamRepository assignedTeamRepository,
      ProjectRepository projectRepository,
      SecurityUtil securityUtil,
      TeamRepository teamRepository,
      TaskRepository taskRepository) {
    this.assignedTeamRepository = assignedTeamRepository;
    this.projectRepository = projectRepository;
    this.securityUtil = securityUtil;
    this.teamRepository = teamRepository;
    this.taskRepository = taskRepository;
  }

  public Map<String, String> assignTeamToProject(AssignedTeamRequest.AssignTeam request) {
    var project = projectRepository.findByIdAndIsDeleted(request.projectId(), false)
        .orElseThrow(() -> new EntityNotFoundException("Project not found"));

    if (project.isComplete()) {
      throw new IllegalStateException("Cannot assign a team to a completed project");
    }

    var assignedTeams = new ArrayList<AssignedTeam>();
    var assignedTeamNames = new ArrayList<String>();

    for (var teamId : request.teamIds()) {

      var team = teamRepository.findByIdAndIsDeleted(teamId, false)
          .orElseThrow(() -> new EntityNotFoundException("Team not found"));

      if (assignedTeamRepository.existsByTeamAndProjectAndIsRemoved(team, project, false)) {
        continue;
      }

      assignedTeams.add(
          new AssignedTeam(
              project,
              null,
              team,
              securityUtil.getLoggedInUser()));

      assignedTeamNames.add(team.getName());
    }

    assignedTeamRepository.saveAll(assignedTeams);

    return Map.of(
        "message", "Teams assigned to project");
  }

  public Map<String, String> removeTeam(UUID assignedTeamId) {
    var assignedTeam = assignedTeamRepository
        .findByIdAndIsRemoved(assignedTeamId, false)
        .orElseThrow(() -> new EntityNotFoundException("Team not assigned to the project"));

    if (assignedTeam.getProject().isComplete()) {
      throw new IllegalStateException("Cannot remove team from a completed activity");
    }

    if (assignedTeam.getProject().isDeleted()) {
      throw new IllegalStateException("Project doesn't exist");
    }

    assignedTeam.setRemoved(true);
    assignedTeam.setRemovedBy(securityUtil.getLoggedInUser());
    assignedTeam.setRemovedDate(LocalDateTime.now());

    assignedTeamRepository.save(assignedTeam);

    return Map.of("message", "Team removed from project");
  }

  @Transactional
  protected void onTeamDelete(Team team) {
    var assignedTeams = assignedTeamRepository.findAllByTeamAndIsRemoved(team, false);
    if (assignedTeams.isEmpty()) {
      return;
    }

    for (var assignedTeam : assignedTeams) {
      assignedTeam.setRemoved(true);
      assignedTeam.setRemovedBy(securityUtil.getLoggedInUser());
      assignedTeam.setRemovedDate(LocalDateTime.now());
      assignedTeamRepository.save(assignedTeam);
    }
  }

  public AssignedTeamResponse.AssignedTeams getProjectAssignedTeams(UUID projectId, Pageable pageable) {
    var project = projectRepository.findByIdAndIsDeleted(projectId, false)
        .orElseThrow(() -> new EntityNotFoundException("project not found"));

    var projectAssignedTeams = assignedTeamRepository
        .findAllByProject(project, pageable)
        .map(p -> new AssignedTeamResponse.AssignedTeam(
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

    return new AssignedTeamResponse.AssignedTeams(
        projectAssignedTeams.getContent(),
        projectAssignedTeams.getTotalElements(),
        projectAssignedTeams.getTotalPages());
  }

  public AssignedTeamResponse.UnassignedTeamsMinimal getProjectUnAssignedTeams(UUID projectId) {
    var project = projectRepository.findByIdAndIsDeleted(projectId, false)
        .orElseThrow(() -> new EntityNotFoundException("project not found"));

    var teams = teamRepository.findAllByIsDeleted(false);
    var assignedTeams = assignedTeamRepository.findAllByProject(project);

    var unassignedTeams = teams.stream()
        .filter(team -> assignedTeams.stream()
            .noneMatch(assigned -> assigned.getTeam().getId().equals(team.getId())
                && !assigned.isRemoved()))
        .map(team -> new AssignedTeamResponse.UnassignedTeamMinimal(
            team.getId(),
            team.getName()))
        .toList();

    return new AssignedTeamResponse.UnassignedTeamsMinimal(unassignedTeams);
  }

  public AssignedTeamResponse.AssignedTeams getTaskAssignedTeams(UUID taskId, Pageable pageable) {
    var task = taskRepository.findByIdAndIsDeleted(taskId, false)
        .orElseThrow(() -> new EntityNotFoundException("Task not found"));

    var projectAssignedTeams = assignedTeamRepository
        .findAllByTask(task, pageable)
        .map(p -> new AssignedTeamResponse.AssignedTeam(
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

    return new AssignedTeamResponse.AssignedTeams(
        projectAssignedTeams.getContent(),
        projectAssignedTeams.getTotalElements(),
        projectAssignedTeams.getTotalPages());
  }

  public AssignedTeamResponse.ActiveProjects getActiveProjects(UUID teamId, Pageable pageable) {
    var team = teamRepository.findByIdAndIsDeleted(teamId, false)
        .orElseThrow(() -> new EntityNotFoundException("Team not found"));

    var assignedTeams = assignedTeamRepository
        .findAllByTeamAndIsRemovedAndProject_IsCompleteAndProject_IsDeletedAndProject_StartDateBeforeAndProject_StartDateIsNotNull(
            team, false, false, false, LocalDateTime.now(), pageable)
        .map(a -> new AssignedTeamResponse.ActiveProject(
            a.getProject().getId(),
            a.getProject().getName(),
            a.getProject().getDeadline()));

    return new AssignedTeamResponse.ActiveProjects(
        assignedTeams.getContent(),
        assignedTeams.getTotalElements(),
        assignedTeams.getTotalPages());
  }

  public AssignedTeamResponse.ActiveTasks getActiveTasks(UUID teamId, Pageable pageable) {
    var team = teamRepository.findByIdAndIsDeleted(teamId, false)
        .orElseThrow(() -> new EntityNotFoundException("Team not found"));

    var assignedTeams = assignedTeamRepository
        .findAllByTeamAndIsRemovedAndTask_IsCompleteAndTask_IsDeletedAndTask_StartDateBeforeAndTask_StartDateIsNotNull(
            team, false, false, false, LocalDateTime.now(), pageable)
        .map(a -> new AssignedTeamResponse.ActiveTask(
            a.getTask().getId(),
            a.getTask().getName(),
            a.getTask().getPriority(),
            a.getTask().getDeadline()));

    return new AssignedTeamResponse.ActiveTasks(
        assignedTeams.getContent(),
        assignedTeams.getTotalElements(),
        assignedTeams.getTotalPages());
  }

  // TODO: Assign team to task by getting teams assigned to parent project
}
