package dev.chillin9panda.ecdd_pms.controller;

import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import dev.chillin9panda.ecdd_pms.response.ProjectPriorityChangeLogResponse;
import dev.chillin9panda.ecdd_pms.response.ProjectStatusChangeLogResponse;
import dev.chillin9panda.ecdd_pms.service.ProjectPriorityChangeLogService;
import dev.chillin9panda.ecdd_pms.service.ProjectStatusChangeLogService;

/**
 * LogController
 */
@RestController
@RequestMapping("/api/logs")
public class LogController {
  private final ProjectStatusChangeLogService projectStatusChangeLogService;
  private final ProjectPriorityChangeLogService projectPriorityChangeLogService;

  public LogController(
      ProjectStatusChangeLogService projectStatusChangeLogService,
      ProjectPriorityChangeLogService projectPriorityChangeLogService) {
    this.projectStatusChangeLogService = projectStatusChangeLogService;
    this.projectPriorityChangeLogService = projectPriorityChangeLogService;
  }

  @GetMapping("/ProjectStatuses/{projectId}")
  public ProjectStatusChangeLogResponse.Logs getProjectStatusLog(
      @PathVariable UUID projectId,
      @PageableDefault(page = 0, size = 25, sort = "createdDate") Pageable pageable) {
    return projectStatusChangeLogService.getChangeLogs(projectId, pageable);
  }

  @GetMapping("/ProjectPriority/{projectId}")
  public ProjectPriorityChangeLogResponse.Logs getLogs(
      @PathVariable UUID projectId,
      @PageableDefault(page = 0, size = 25, sort = "createdDate") Pageable pageable) {
    return projectPriorityChangeLogService.getLogs(projectId, pageable);
  }
}
