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

import dev.chillin9panda.ecdd_pms.request.TaskStatusRequest;
import dev.chillin9panda.ecdd_pms.response.TaskStatusResponse;
import dev.chillin9panda.ecdd_pms.service.TaskStatusService;
import jakarta.validation.Valid;

/**
 * TaskStatusController
 */
@RestController
@RequestMapping("/api/TaskStatus")
public class TaskStatusController {
  private final TaskStatusService taskStatusService;

  public TaskStatusController(TaskStatusService taskStatusService) {
    this.taskStatusService = taskStatusService;
  }

  @PostMapping("/create")
  public Map<String, String> create(@Valid @RequestBody TaskStatusRequest.Create request) {
    return taskStatusService.create(request);
  }

  @DeleteMapping("/delete/{taskStatusId}")
  public Map<String, String> delete(@PathVariable UUID taskStatusId) {
    return taskStatusService.delete(taskStatusId);
  }

  @GetMapping("/statuses")
  public TaskStatusResponse.Statuses getStatuses(
      @PageableDefault(page = 0, size = 25, sort = "createdDate") Pageable pageable) {
    return taskStatusService.getStatuses(pageable);
  }

  @GetMapping("/minimal")
  public TaskStatusResponse.StatusesMinimal getStatuses() {
    return taskStatusService.getStatuses();
  }
}
