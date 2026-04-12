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

import dev.chillin9panda.ecdd_pms.request.ProjectAssignedTeamRequest;
import dev.chillin9panda.ecdd_pms.response.ProjectAssignedTeamResponse;
import dev.chillin9panda.ecdd_pms.service.ProjectAssignedTeamService;

/**
 * ProjectAssignedTeamController
 */
@RestController
@RequestMapping("/api/ProjectAssignedTeam")
public class ProjectAssignedTeamController {
  private final ProjectAssignedTeamService projectAssignedTeamService;

  public ProjectAssignedTeamController(ProjectAssignedTeamService projectAssignedTeamService) {
    this.projectAssignedTeamService = projectAssignedTeamService;
  }

  @PostMapping("/create")
  public Map<String, String> assignTeam(@RequestBody ProjectAssignedTeamRequest.AssignTeam request) {
    return projectAssignedTeamService.assignTeam(request);
  }

  @DeleteMapping("/delete/{projectAssignedTeamId}")
  public Map<String, String> removeTeam(@PathVariable UUID projectAssignedTeamId) {
    return projectAssignedTeamService.removeTeam(projectAssignedTeamId);
  }

  @GetMapping("/assigned-teams/{projectId}")
  public ProjectAssignedTeamResponse.AssignedTeams getAssignedTeams(
      @PathVariable UUID projectId,
      @PageableDefault(page = 0, size = 25, sort = "createdDate") Pageable pageable) {
    return projectAssignedTeamService.getAssignedTeams(projectId, pageable);
  }
}
