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
import dev.chillin9panda.ecdd_pms.response.ProjectTimeChangeLogResponse;
import dev.chillin9panda.ecdd_pms.response.TaskStatusChangeLogResponse;
import dev.chillin9panda.ecdd_pms.service.ProjectPriorityChangeLogService;
import dev.chillin9panda.ecdd_pms.service.ProjectStatusChangeLogService;
import dev.chillin9panda.ecdd_pms.service.ProjectTimeChangeLogService;
import dev.chillin9panda.ecdd_pms.service.TaskStatusChangeLogService;

/**
 * LogController
 */
@RestController
@RequestMapping("/api/logs")
public class LogController {
  private final ProjectStatusChangeLogService projectStatusChangeLogService;
  private final ProjectPriorityChangeLogService projectPriorityChangeLogService;
  private final ProjectTimeChangeLogService projectTimeChangeLogService;
  private final TaskStatusChangeLogService taskStatusChangeLogService;

  public LogController(
      ProjectStatusChangeLogService projectStatusChangeLogService,
      ProjectPriorityChangeLogService projectPriorityChangeLogService,
      ProjectTimeChangeLogService projectTimeChangeLogService,
      TaskStatusChangeLogService taskStatusChangeLogService) {
    this.projectStatusChangeLogService = projectStatusChangeLogService;
    this.projectPriorityChangeLogService = projectPriorityChangeLogService;
    this.projectTimeChangeLogService = projectTimeChangeLogService;
    this.taskStatusChangeLogService = taskStatusChangeLogService;
  }

  @GetMapping("/ProjectStatuses/{projectId}")
  public ProjectStatusChangeLogResponse.Logs getProjectStatusLog(
      @PathVariable UUID projectId,
      @PageableDefault(page = 0, size = 25, sort = "createdDate") Pageable pageable) {
    return projectStatusChangeLogService.getChangeLogs(projectId, pageable);
  }

  @GetMapping("/ProjectPriority/{projectId}")
  public ProjectPriorityChangeLogResponse.Logs getProjectPriotiyLogs(
      @PathVariable UUID projectId,
      @PageableDefault(page = 0, size = 25, sort = "createdDate") Pageable pageable) {
    return projectPriorityChangeLogService.getLogs(projectId, pageable);
  }

  @GetMapping("/ProjectTimeChange/{projectId}")
  public ProjectTimeChangeLogResponse.Logs getProjectTimeLogs(
      @PathVariable UUID projectId,
      @PageableDefault(page = 0, size = 25, sort = "createdDate") Pageable pageable) {
    return projectTimeChangeLogService.getLogs(projectId, pageable);
  }

  @GetMapping("/TaskStatus/{taskId}")
  public TaskStatusChangeLogResponse.Logs getTaskStatusLog(
      @PathVariable UUID taskId,
      @PageableDefault(page = 0, size = 25, sort = "createdDate") Pageable pageable) {
    return taskStatusChangeLogService.getChangeLogs(taskId, pageable);
  }

}
