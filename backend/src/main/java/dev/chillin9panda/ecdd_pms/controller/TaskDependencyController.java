package dev.chillin9panda.ecdd_pms.controller;

import java.util.List;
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

import dev.chillin9panda.ecdd_pms.model.TaskDependency.DependencyType;
import dev.chillin9panda.ecdd_pms.request.TaskDependencyRequest;
import dev.chillin9panda.ecdd_pms.response.TaskDependencyResponse;
import dev.chillin9panda.ecdd_pms.service.TaskDependencyService;
import jakarta.validation.Valid;

/**
 * TaskDependencyController
 */
@RestController
@RequestMapping("/api/TaskDependency")
public class TaskDependencyController {
  private final TaskDependencyService taskDependencyService;

  public TaskDependencyController(TaskDependencyService taskDependencyService) {
    this.taskDependencyService = taskDependencyService;
  }

  @GetMapping("/types")
  public List<Map<DependencyType, String>> getDependecyTypes() {
    return taskDependencyService.getDependecyTypes();
  }

  @PostMapping("/create")
  public Map<String, String> addDependency(
      @Valid @RequestBody TaskDependencyRequest.AddDependency request) {
    return taskDependencyService.addDependency(request);
  }

  @DeleteMapping("/remove/{taskDependencyId}")
  public Map<String, String> removeDependency(@PathVariable UUID taskDependencyId) {
    return taskDependencyService.removeDependency(taskDependencyId);
  }

  @GetMapping("/dependents/{taskId}")
  public TaskDependencyResponse.Dependents getDependentTasks(
      @PathVariable UUID taskId,
      @PageableDefault(page = 0, size = 25, sort = "createdDate") Pageable pageable) {
    return taskDependencyService.getDependentTasks(taskId, pageable);
  }

  @GetMapping("/parents/{taskId}")
  public TaskDependencyResponse.Dependents getParentTasks(
      @PathVariable UUID taskId,
      @PageableDefault(page = 0, size = 25, sort = "createdDate") Pageable pageable) {
    return taskDependencyService.getParentTasks(taskId, pageable);
  }
}
