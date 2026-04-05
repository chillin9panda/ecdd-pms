package dev.chillin9panda.ecdd_pms.controller;

import java.util.Map;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import dev.chillin9panda.ecdd_pms.request.ProjectPriorityRequest;
import dev.chillin9panda.ecdd_pms.response.ProjectPriorityResponse;
import dev.chillin9panda.ecdd_pms.service.ProjectPriorityService;

/**
 * ProjectPriorityController
 */
@RestController
@RequestMapping("/api/ProjectPriority")
public class ProjectPriorityController {
  private final ProjectPriorityService projectPriorityService;

  public ProjectPriorityController(ProjectPriorityService projectPriorityService) {
    this.projectPriorityService = projectPriorityService;
  }

  @PostMapping("/create")
  public Map<String, String> createPriority(@RequestBody ProjectPriorityRequest.Create request) {
    return projectPriorityService.createPriority(request);
  }

  @DeleteMapping("/delete/{priorityId}")
  public Map<String, String> deletePriority(UUID priorityId) {
    return projectPriorityService.deletePriority(priorityId);
  }

  @GetMapping("/priorities")
  public ProjectPriorityResponse.Priorities getProrities(
      @PageableDefault(page = 0, size = 25, sort = "createdDate") Pageable pageable) {
    return projectPriorityService.getProrities(pageable);
  }

  @GetMapping("/priorities/minimal")
  public ProjectPriorityResponse.PrioritiesMinimal getProrities() {
    return projectPriorityService.getProrities();
  }
}
