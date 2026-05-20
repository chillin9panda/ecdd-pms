package dev.chillin9panda.ecdd_pms.controller;

import java.util.Map;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import dev.chillin9panda.ecdd_pms.request.AssignedTeamRequest;
import dev.chillin9panda.ecdd_pms.response.AssignedTeamResponse;
import dev.chillin9panda.ecdd_pms.service.AssignedTeamService;

/**
 * AssignedTeamController
 */
@RestController
@RequestMapping("/api/ProjectAssignedTeam")
public class AssignedTeamController {
  private final AssignedTeamService assignedTeamService;

  public AssignedTeamController(AssignedTeamService assignedTeamService) {
    this.assignedTeamService = assignedTeamService;
  }

  @PostMapping("/assign/project")
  public Map<String, String> assignTeamToProject(@RequestBody AssignedTeamRequest.AssignTeam request) {
    return assignedTeamService.assignTeamToProject(request);
  }

  @DeleteMapping("/delete/{assignedTeamId}")
  public Map<String, String> removeTeam(@PathVariable UUID assignedTeamId) {
    return assignedTeamService.removeTeam(assignedTeamId);
  }

  @GetMapping("/assigned-project-teams/{projectId}")
  public AssignedTeamResponse.AssignedTeams getProjectAssignedTeams(
      @PathVariable UUID projectId,
      @PageableDefault(page = 0, size = 25, sort = "assignedDate") Pageable pageable) {
    return assignedTeamService.getProjectAssignedTeams(projectId, pageable);
  }

  @GetMapping("/unassigned-project-teams/{projectId}")
  public AssignedTeamResponse.UnassignedTeamsMinimal getProjectUnAssignedTeams(@PathVariable UUID projectId) {
    return assignedTeamService.getProjectUnAssignedTeams(projectId);
  }

  @GetMapping("/assigned-task-teams/{taskId}")
  public AssignedTeamResponse.AssignedTeams getTaskAssignedTeams(
      @PathVariable UUID taskId,
      @PageableDefault(page = 0, size = 25, sort = "assignedDate") Pageable pageable) {
    return assignedTeamService.getTaskAssignedTeams(taskId, pageable);
  }

  @GetMapping("/active-projects/{teamId}")
  public AssignedTeamResponse.ActiveProjects getActiveProjects(
      @PathVariable UUID teamId,
      @PageableDefault(page = 0, size = 6, sort = "project.deadline") Pageable pageable) {
    return assignedTeamService.getActiveProjects(teamId, pageable);
  }

  @GetMapping("/active-tasks/{teamId}")
  public AssignedTeamResponse.ActiveTasks getActiveTasks(
      @PathVariable UUID teamId,
      @PageableDefault(page = 0, size = 6, sort = "task.deadline") Pageable pageable) {
    return assignedTeamService.getActiveTasks(teamId, pageable);
  }
}
