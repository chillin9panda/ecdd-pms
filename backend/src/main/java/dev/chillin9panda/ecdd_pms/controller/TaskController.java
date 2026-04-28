package dev.chillin9panda.ecdd_pms.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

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
  public int getCountByCompleted(boolean status) {
    return taskService.getCountByCompleted(status);
  }
}
