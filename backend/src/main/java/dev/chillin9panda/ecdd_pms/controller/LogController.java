package dev.chillin9panda.ecdd_pms.controller;

import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import dev.chillin9panda.ecdd_pms.response.ChangeLogResponse;
import dev.chillin9panda.ecdd_pms.service.ChangeLogService;

/**
 * LogController
 */
@RestController
@RequestMapping("/api/logs")
public class LogController {
  private final ChangeLogService changeLogService;

  public LogController(ChangeLogService changeLogService) {
    this.changeLogService = changeLogService;
  }

  @GetMapping("/ProjectStatuses/{projectId}")
  public ChangeLogResponse.SPChangeLogs getProjectStatusLog(
      @PathVariable UUID projectId,
      @PageableDefault(page = 0, size = 25, sort = "createdDate") Pageable pageable) {
    return changeLogService.getProjectStatusLog(projectId, pageable);
  }

  @GetMapping("/ProjectTimeChange/{projectId}")
  public ChangeLogResponse.TimeChangeLogs getProjectTimeLogs(
      @PathVariable UUID projectId,
      @PageableDefault(page = 0, size = 25, sort = "createdDate") Pageable pageable) {
    return changeLogService.getProjectTimeLog(projectId, pageable);
  }

  @GetMapping("/TaskStatus/{taskId}")
  public ChangeLogResponse.SPChangeLogs getTaskStatusLog(
      @PathVariable UUID taskId,
      @PageableDefault(page = 0, size = 25, sort = "createdDate") Pageable pageable) {
    return changeLogService.getTaskStatusLog(taskId, pageable);
  }

  @GetMapping("/TaskTimeChange/{taskId}")
  public ChangeLogResponse.TimeChangeLogs getTaskTimeLogs(
      @PathVariable UUID taskId,
      @PageableDefault(page = 0, size = 25, sort = "createdDate") Pageable pageable) {
    return changeLogService.getTaskTimeLog(taskId, pageable);
  }

  @GetMapping("/TaskPriority/{taskId}")
  public ChangeLogResponse.SPChangeLogs getTaskPriorityLog(
      @PathVariable UUID taskId,
      @PageableDefault(page = 0, size = 25, sort = "createdDate") Pageable pageable) {
    return changeLogService.getTaskPriorityLog(taskId, pageable);
  }
}
