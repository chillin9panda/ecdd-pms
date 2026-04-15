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

import dev.chillin9panda.ecdd_pms.request.ProjectStatusRequest;
import dev.chillin9panda.ecdd_pms.response.ProjectStatusResponse;
import dev.chillin9panda.ecdd_pms.service.ProjectStatusService;

/**
 * ProjectStatusController
 */
@RestController
@RequestMapping("/api/ProjectStatues")
public class ProjectStatusController {
  private final ProjectStatusService projectStatusService;

  public ProjectStatusController(ProjectStatusService projectStatusService) {
    this.projectStatusService = projectStatusService;
  }

  @PostMapping("/create")
  public Map<String, String> createPriority(@RequestBody ProjectStatusRequest.Create request) {
    return projectStatusService.createStatus(request);
  }

  @DeleteMapping("/delete/{statusId}")
  public Map<String, String> deletePriority(UUID statusId) {
    return projectStatusService.deleteStatus(statusId);
  }

  @GetMapping("/statuses")
  public ProjectStatusResponse.Statuses getStatuses(
      @PageableDefault(page = 0, size = 25, sort = "createdDate") Pageable pageable) {
    return projectStatusService.getStatuses(pageable);
  }

  @GetMapping("/statuses/minimal")
  public ProjectStatusResponse.StatusesMinimal getStatuses() {
    return projectStatusService.getStatuses();
  }
}
