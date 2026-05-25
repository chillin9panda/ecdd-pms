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

import dev.chillin9panda.ecdd_pms.request.ProjectRequest;
import dev.chillin9panda.ecdd_pms.response.ProjectResponse;
import dev.chillin9panda.ecdd_pms.service.ProjectService;
import jakarta.validation.Valid;

/**
 * ProjectController
 */
@RestController
@RequestMapping("/api/project")
public class ProjectController {
  private final ProjectService projectService;

  public ProjectController(ProjectService projectService) {
    this.projectService = projectService;
  }

  @PostMapping("/create")
  public Map<String, String> createProject(@Valid @RequestBody ProjectRequest.Create request) {
    return projectService.createProject(request);
  }

  @PostMapping("/change-status")
  public Map<String, String> changeStatus(@Valid @RequestBody ProjectRequest.UpdateStatus request) {
    return projectService.changeStatus(request);
  }

  @PostMapping("/change-deadline")
  public Map<String, String> changeDeadline(@Valid @RequestBody ProjectRequest.UpdateTime request) {
    return projectService.changeDeadline(request);
  }

  @PostMapping("/change-starttime")
  public Map<String, String> changeStartTime(@Valid @RequestBody ProjectRequest.UpdateTime request) {
    return projectService.changeStartTime(request);
  }

  @PostMapping("/complete/{projectId}")
  public Map<String, String> completeProject(@PathVariable UUID projectId) {
    return projectService.completeProject(projectId);
  }

  @DeleteMapping("/delete/{projectId}")
  public Map<String, String> deleteProject(@PathVariable UUID projectId) {
    return projectService.deleteProject(projectId);
  }

  @GetMapping("/detail/{projectId}")
  public ProjectResponse.Detail getDetail(@PathVariable UUID projectId) {
    return projectService.getDetail(projectId);
  }

  @GetMapping("/get-all")
  public ProjectResponse.Projects getProjects(
      @PageableDefault(page = 0, size = 25, sort = "createdDate") Pageable pageable) {
    return projectService.getProjects(pageable);
  }

  @GetMapping("/get-minimal")
  public ProjectResponse.ProjectsMinimal getProjects() {
    return projectService.getProjects();
  }

  @GetMapping("/count/{status}")
  public int getProjectCountByCompleted(@PathVariable boolean status) {
    return projectService.getProjectCountByCompleted(status);
  }

  @GetMapping("/counts/{status}")
  public int getProjectCountByStatus(@PathVariable("status") String status) {
    return projectService.getProjectCountByStatus(status);
  }

  @GetMapping("/recent")
  public ProjectResponse.RecentProjects getRecentProjects(
      @PageableDefault(page = 0, size = 3, sort = "createdDate") Pageable pageable) {
    return projectService.getRecentProjects(pageable);
  }
}
