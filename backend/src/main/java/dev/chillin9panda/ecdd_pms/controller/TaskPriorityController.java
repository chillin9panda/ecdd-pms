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

import dev.chillin9panda.ecdd_pms.request.TaskPriorityRequest;
import dev.chillin9panda.ecdd_pms.response.TaskPriorityResponse;
import dev.chillin9panda.ecdd_pms.service.TaskPriorityService;
import jakarta.validation.Valid;

/**
 * TaskPriorityController
 */
@RestController
@RequestMapping("/api/TaskPriority")
public class TaskPriorityController {
  private final TaskPriorityService taskPriorityService;

  public TaskPriorityController(TaskPriorityService taskPriorityService) {
    this.taskPriorityService = taskPriorityService;
  }

  @PostMapping("/create")
  public Map<String, String> create(@Valid @RequestBody TaskPriorityRequest.Create request) {
    return taskPriorityService.create(request);
  }

  @DeleteMapping("/delete/{taskPriorityId}")
  public Map<String, String> delete(@PathVariable UUID taskPriorityId) {
    return taskPriorityService.delete(taskPriorityId);
  }

  @GetMapping("/priorities")
  public TaskPriorityResponse.Priorities getPriorities(
      @PageableDefault(page = 0, size = 25, sort = "createdDate") Pageable pageable) {
    return taskPriorityService.getPriorities(pageable);
  }

  @GetMapping("/minimal")
  public TaskPriorityResponse.PrioritiesMinimal getPriorities() {
    return taskPriorityService.getPriorities();
  }
}
