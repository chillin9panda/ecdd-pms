package dev.chillin9panda.ecdd_pms.service;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import dev.chillin9panda.ecdd_pms.model.Task;
import dev.chillin9panda.ecdd_pms.model.TaskDependency;
import dev.chillin9panda.ecdd_pms.model.TaskDependency.DependencyType;
import dev.chillin9panda.ecdd_pms.repository.TaskDependencyRepository;
import dev.chillin9panda.ecdd_pms.repository.TaskRepository;
import dev.chillin9panda.ecdd_pms.request.TaskDependencyRequest;
import dev.chillin9panda.ecdd_pms.response.TaskDependencyResponse;
import dev.chillin9panda.ecdd_pms.util.SecurityUtil;
import dev.chillin9panda.ecdd_pms.util.UserUtils;
import jakarta.persistence.EntityNotFoundException;

/**
 * TaskDependencyService
 */
@Service
public class TaskDependencyService {
  private final SecurityUtil securityUtil;
  private final TaskDependencyRepository taskDependencyRepository;
  private final UserUtils userUtils;
  private final TaskRepository taskRepository;

  public TaskDependencyService(
      SecurityUtil securityUtil,
      TaskDependencyRepository taskDependencyRepository,
      TaskRepository taskRepository,
      UserUtils userUtils) {
    this.securityUtil = securityUtil;
    this.taskDependencyRepository = taskDependencyRepository;
    this.userUtils = userUtils;
    this.taskRepository = taskRepository;
  }

  protected void assignTaskDependency(Task predecessorTask, Task successorTask, DependencyType dependencyType) {
    if (taskDependencyRepository.existsByPredecessorTaskAndSuccessorTaskAndDependencyTypeAndIsDeleted(
        predecessorTask, successorTask, dependencyType, false)) {
      throw new IllegalStateException("These tasks already have the selected dependency");
    }

    taskDependencyRepository.save(
        new TaskDependency(
            predecessorTask,
            successorTask,
            dependencyType,
            securityUtil.getLoggedInUser()));
  }

  public List<Map<DependencyType, String>> getDependecyTypes() {
    return Arrays
        .stream(DependencyType.values())
        .map(type -> Collections.singletonMap(type, type.getLabel()))
        .toList();
  }

  public Map<String, String> addDependency(TaskDependencyRequest.AddDependency request) {
    var predecessorTask = taskRepository.findByIdAndIsDeleted(request.predecessorTaskId(), false)
        .orElseThrow(() -> new EntityNotFoundException("Predecessor task not found"));

    var successorTask = taskRepository.findByIdAndIsDeleted(request.successorTaskId(), false)
        .orElseThrow(() -> new EntityNotFoundException("Successor task not found"));

    assignTaskDependency(
        predecessorTask,
        successorTask,
        request.dependencyType());

    return Map.of("message", "Task dependency defined");
  }

  protected void onTaskDelete(Task task) {
    var dependencies = taskDependencyRepository.findActiveDependenciesByTask(task);
    if (dependencies.isEmpty()) {
      return;
    }

    var user = securityUtil.getLoggedInUser();
    var now = LocalDateTime.now();

    for (var dependency : dependencies) {
      dependency.setDeleted(true);
      dependency.setDeletedBy(user);
      dependency.setDeletedDate(now);
    }

    taskDependencyRepository.saveAll(dependencies);
  }

  public Map<String, String> removeDependency(UUID taskDependencyId) {
    var taskDependency = taskDependencyRepository.findByIdAndIsDeleted(taskDependencyId, false)
        .orElseThrow(() -> new EntityNotFoundException("TAsk dependecy not found"));

    taskDependency.setDeleted(true);
    taskDependency.setDeletedBy(securityUtil.getLoggedInUser());
    taskDependency.setDeletedDate(LocalDateTime.now());
    taskDependencyRepository.save(taskDependency);

    return Map.of("message", "Task dependency removed");
  }

  public TaskDependencyResponse.Dependents getDependentTasks(UUID taskId, Pageable pageable) {
    var task = taskRepository.findByIdAndIsDeleted(taskId, false)
        .orElseThrow(() -> new EntityNotFoundException("Task not found"));

    var dependents = taskDependencyRepository
        .findAllByPredecessorTaskAndIsDeleted(task, false, pageable)
        .map(t -> new TaskDependencyResponse.Dependent(
            t.getId(),
            List.of(
                Map.of("id", t.getSuccessorTask().getId().toString()),
                Map.of("name", t.getSuccessorTask().getName())),
            t.getDependencyType().getLabel(),
            t.getSuccessorTask().isComplete(),
            t.getCreatedData(),
            userUtils.getUserIdAndUsernameMapped(t.getCreatedBy())));

    return new TaskDependencyResponse.Dependents(
        dependents.getContent(),
        dependents.getTotalElements(),
        dependents.getTotalPages());
  }

  public TaskDependencyResponse.Dependents getParentTasks(UUID taskId, Pageable pageable) {
    var task = taskRepository.findByIdAndIsDeleted(taskId, false)
        .orElseThrow(() -> new EntityNotFoundException("Task not found"));

    var dependents = taskDependencyRepository
        .findAllBySuccessorTaskAndIsDeleted(task, false, pageable)
        .map(t -> new TaskDependencyResponse.Dependent(
            t.getId(),
            List.of(
                Map.of("id", t.getPredecessorTask().getId().toString()),
                Map.of("name", t.getPredecessorTask().getName())),
            t.getDependencyType().getLabel(),
            t.getPredecessorTask().isComplete(),
            t.getCreatedData(),
            userUtils.getUserIdAndUsernameMapped(t.getCreatedBy())));

    return new TaskDependencyResponse.Dependents(
        dependents.getContent(),
        dependents.getTotalElements(),
        dependents.getTotalPages());
  }
}
