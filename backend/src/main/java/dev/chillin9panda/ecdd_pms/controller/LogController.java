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

  @GetMapping("/ProjectStatuses")
  public ChangeLogResponse.SPChangeLogs getProjectStatusLog(
      @PageableDefault(page = 0, size = 25, sort = "createdDate") Pageable pageable) {
    return changeLogService.getProjectStatusLog(pageable);
  }

  @GetMapping("/ProjectTimeChange")
  public ChangeLogResponse.TimeChangeLogs getProjectTimeLogs(
      @PageableDefault(page = 0, size = 25, sort = "createdDate") Pageable pageable) {
    return changeLogService.getProjectTimeLog(pageable);
  }

  @GetMapping("/TaskStatus")
  public ChangeLogResponse.SPChangeLogs getTaskStatusLog(
      @PageableDefault(page = 0, size = 25, sort = "createdDate") Pageable pageable) {
    return changeLogService.getTaskStatusLog(pageable);
  }

  @GetMapping("/TaskTimeChange")
  public ChangeLogResponse.TimeChangeLogs getTaskTimeLogs(
      @PageableDefault(page = 0, size = 25, sort = "createdDate") Pageable pageable) {
    return changeLogService.getTaskTimeLog(pageable);
  }

  @GetMapping("/TaskPriority")
  public ChangeLogResponse.SPChangeLogs getTaskPriorityLog(
      @PageableDefault(page = 0, size = 25, sort = "createdDate") Pageable pageable) {
    return changeLogService.getTaskPriorityLog(pageable);
  }
}
