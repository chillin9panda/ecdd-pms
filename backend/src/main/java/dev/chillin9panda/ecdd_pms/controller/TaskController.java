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

import dev.chillin9panda.ecdd_pms.request.TaskRequest;
import dev.chillin9panda.ecdd_pms.response.TaskResponse;
import dev.chillin9panda.ecdd_pms.service.TaskService;

/**
 * TaskController
 */
@RestController
@RequestMapping("/api/task")
public class TaskController {
  private final TaskService taskService;

  public TaskController(TaskService taskService) {
    this.taskService = taskService;
  }

  @GetMapping("/count/{status}")
  public int getCountByCompleted(@PathVariable boolean status) {
    return taskService.getCountByCompleted(status);
  }

  @PostMapping("/create")
  public Map<String, String> create(@RequestBody TaskRequest.Create request) {
    return taskService.create(request);
  }

  @DeleteMapping("/delete/{taskId}")
  public Map<String, String> deleteTask(@PathVariable UUID taskId) {
    return taskService.deleteTask(taskId);
  }

  @PostMapping("/change/status")
  public Map<String, String> changeStatus(@RequestBody TaskRequest.UpdateStatus request) {
    return taskService.changeStatus(request);
  }

  @PostMapping("/change/deadline")
  public Map<String, String> changeDeadline(@RequestBody TaskRequest.UpdateTime request) {
    return taskService.changeDeadline(request);
  }

  @PostMapping("/change/starttime")
  public Map<String, String> changeStartTime(@RequestBody TaskRequest.UpdateTime request) {
    return taskService.changeStartTime(request);
  }

  @PostMapping("/complete/{taskId}")
  public Map<String, String> completeTask(@PathVariable UUID taskId) {
    return taskService.completeTask(taskId);
  }

  @GetMapping("/detail/{taskId}")
  public TaskResponse.Detail getDetail(@PathVariable UUID taskId) {
    return taskService.getDetail(taskId);
  }

  @GetMapping("/getAll/{projectId}")
  public TaskResponse.Tasks getTasks(@PathVariable UUID projectId,
      @PageableDefault(page = 0, size = 25, sort = "createdDate") Pageable pageable) {
    return taskService.getTasks(projectId, pageable);
  }

  @GetMapping("/minimal/{projectId}")
  public TaskResponse.TasksMinimal getTasks(@PathVariable UUID projectId) {
    return taskService.getTasks(projectId);
  }
}
