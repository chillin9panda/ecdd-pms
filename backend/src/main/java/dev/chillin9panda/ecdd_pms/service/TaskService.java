package dev.chillin9panda.ecdd_pms.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import dev.chillin9panda.ecdd_pms.enums.TimeChanged;
import dev.chillin9panda.ecdd_pms.model.Task;
import dev.chillin9panda.ecdd_pms.repository.ProjectRepository;
import dev.chillin9panda.ecdd_pms.repository.TaskPriorityRepository;
import dev.chillin9panda.ecdd_pms.repository.TaskRepository;
import dev.chillin9panda.ecdd_pms.repository.TaskStatusRepository;
import dev.chillin9panda.ecdd_pms.request.TaskPriorityChangeLogRequest;
import dev.chillin9panda.ecdd_pms.request.TaskRequest;
import dev.chillin9panda.ecdd_pms.request.TaskStatusChangeLogRequest;
import dev.chillin9panda.ecdd_pms.request.TaskTimeChangeLogRequest;
import dev.chillin9panda.ecdd_pms.response.TaskResponse;
import dev.chillin9panda.ecdd_pms.util.SecurityUtil;
import dev.chillin9panda.ecdd_pms.util.UserUtils;
import jakarta.persistence.EntityNotFoundException;
import jakarta.transaction.Transactional;

/**
 * TaskService
 */
@Service
public class TaskService {
  private final TaskRepository taskRepository;
  private final TaskStatusRepository taskStatusRepository;
  private final TaskPriorityRepository taskPriorityRepository;
  private final UserUtils userUtils;
  private final SecurityUtil securityUtil;
  private final TaskStatusChangeLogService taskStatusChangeLogService;
  private final TaskPriorityChangeLogService taskPriorityChangeLogService;
  private final TaskTimeChangeLogService taskTimeChangeLogService;
  private final ProjectRepository projectRepository;

  public TaskService(
      SecurityUtil securityUtil,
      TaskPriorityRepository taskPriorityRepository,
      TaskRepository taskRepository,
      TaskStatusRepository taskStatusRepository,
      UserUtils userUtils,
      TaskPriorityChangeLogService taskPriorityChangeLogService,
      TaskStatusChangeLogService taskStatusChangeLogService,
      TaskTimeChangeLogService taskTimeChangeLogService,
      ProjectRepository projectRepository) {
    this.taskRepository = taskRepository;
    this.taskStatusRepository = taskStatusRepository;
    this.taskPriorityRepository = taskPriorityRepository;
    this.userUtils = userUtils;
    this.securityUtil = securityUtil;
    this.taskStatusChangeLogService = taskStatusChangeLogService;
    this.taskPriorityChangeLogService = taskPriorityChangeLogService;
    this.taskTimeChangeLogService = taskTimeChangeLogService;
    this.projectRepository = projectRepository;
  }

  @Transactional
  public Map<String, String> create(TaskRequest.Create request) {
    var project = projectRepository.findByIdAndIsDeleted(request.projectId(), false)
        .orElseThrow(() -> new EntityNotFoundException("Project not found"));

    if (project.isComplete()) {
      throw new IllegalStateException("Cannot create a new task for a completed project");
    }

    if (null != request.deadline() && null != project.getDeadline()) {
      if (request.deadline().isAfter(project.getDeadline())) {
        throw new IllegalStateException("Task deadline cannot be after project deadline");
      }
    }

    if (null != request.startDate() && null != project.getStartDate()) {
      if (request.startDate().isBefore(project.getStartDate())) {
        throw new IllegalStateException("Task starting time cannot be before project starting time");
      }
    }

    var status = null != request.taskStatusId()
        ? taskStatusRepository.findByIdAndIsDeleted(request.taskStatusId(), false)
            .orElseThrow(() -> new EntityNotFoundException("Task status not found"))
        : null;

    var priority = null != request.taskPriorityId()
        ? taskPriorityRepository.findByIdAndIsDeleted(request.taskPriorityId(), false)
            .orElseThrow(() -> new EntityNotFoundException("Task priority not found"))
        : null;

    var task = taskRepository.save(
        new Task(
            request.name(),
            request.description(),
            request.scope(),
            request.deadline(),
            request.startDate(),
            status,
            priority,
            project,
            securityUtil.getLoggedInUser()));

    if (null != status) {
      taskStatusChangeLogService.addEntry(
          new TaskStatusChangeLogRequest.AddEntry(
              task,
              "New task",
              null,
              status));
    }

    if (null != priority) {
      taskPriorityChangeLogService.addEntry(
          new TaskPriorityChangeLogRequest.AddEntry(
              task,
              "New task",
              null,
              priority));
    }

    if (null != request.startDate()) {
      taskTimeChangeLogService.addEntry(
          new TaskTimeChangeLogRequest.AddEntry(
              task,
              "New Task",
              TimeChanged.START_TIME.toString(),
              null,
              request.startDate()));
    }

    if (null != request.deadline()) {
      taskTimeChangeLogService.addEntry(
          new TaskTimeChangeLogRequest.AddEntry(
              task,
              "New Task",
              TimeChanged.START_TIME.toString(),
              null,
              request.startDate()));
    }

    return Map.of("message", "Task created");
  }

  public Map<String, String> deleteTask(UUID taskId) {
    var task = taskRepository.findByIdAndIsDeleted(taskId, false)
        .orElseThrow(() -> new EntityNotFoundException("Task not found"));

    if (task.isComplete()) {
      throw new IllegalStateException("Cannot delete a completed task");
    }

    task.setDeleted(true);
    task.setDeletedDate(LocalDateTime.now());
    task.setDeletedBy(securityUtil.getLoggedInUser());
    taskRepository.save(task);

    return Map.of("message", "Task deleted");
  }

  public Map<String, String> changeStatus(TaskRequest.UpdateStatus request) {
    var task = taskRepository.findByIdAndIsDeleted(request.taskId(), false)
        .orElseThrow(() -> new EntityNotFoundException("Task not found"));

    if (task.isComplete()) {
      throw new IllegalStateException("Cannot update status for a completed task");
    }

    var oldStatus = task.getStatus();

    var newStatus = taskStatusRepository.findByIdAndIsDeleted(request.newStatusId(), false)
        .orElseThrow(() -> new EntityNotFoundException("Task not found"));

    if (oldStatus.equals(newStatus)) {
      throw new IllegalStateException("Cannot update status to itself");
    }

    task.setStatus(newStatus);
    taskRepository.save(task);

    taskStatusChangeLogService.addEntry(
        new TaskStatusChangeLogRequest.AddEntry(
            task,
            request.reason(),
            oldStatus,
            newStatus));

    return Map.of("message", "Task status updated");
  }

  public Map<String, String> changePriority(TaskRequest.UpdatePriority request) {
    var task = taskRepository.findByIdAndIsDeleted(request.taskId(), false)
        .orElseThrow(() -> new EntityNotFoundException("Task not found"));

    if (task.isComplete()) {
      throw new IllegalStateException("Cannot update priority for a completed task");
    }

    var oldPriority = task.getPriority();

    var newPriority = taskPriorityRepository
        .findByIdAndIsDeleted(request.newPriorityId(), false)
        .orElseThrow(() -> new EntityNotFoundException("Task priority not found"));

    if (oldPriority.equals(newPriority)) {
      throw new IllegalStateException("Cannot update priority to itself");
    }

    task.setPriority(newPriority);
    taskRepository.save(task);

    taskPriorityChangeLogService.addEntry(
        new TaskPriorityChangeLogRequest.AddEntry(
            task,
            request.reason(),
            oldPriority,
            newPriority));

    return Map.of("message", "Task priority updated");
  }

  /**
   * @param task
   * @param reason
   * @param timeChanged
   * @param changeTo
   * @implNote validate and save project datetimes
   */
  @Transactional
  private void changeTime(Task task, String reason, TimeChanged timeChanged, LocalDateTime changeTo) {
    LocalDateTime current, projectTime;

    switch (timeChanged) {
      case START_TIME -> current = task.getStartDate();
      case COMPLETED_TIME -> current = task.getCompletedDate();
      case DEADLINE -> current = task.getDeadline();
      default -> throw new IllegalStateException("unknown time type passed");
    }

    if (current.equals(changeTo)) {
      throw new IllegalStateException("Can't change time to itself");
    }

    switch (timeChanged) {
      case START_TIME -> projectTime = task.getProject().getStartDate();
      case COMPLETED_TIME -> projectTime = task.getProject().getCompletedDate();
      case DEADLINE -> projectTime = task.getProject().getDeadline();
      default -> throw new IllegalStateException("unknown time type passed");
    }

    if (timeChanged.equals(TimeChanged.START_TIME)) {
      if (changeTo.isBefore(projectTime)) {
        throw new IllegalStateException("Can't change start time to before project start time");
      }
    }

    if (timeChanged.equals(TimeChanged.COMPLETED_TIME)
        || timeChanged.equals(TimeChanged.DEADLINE)) {
      if (changeTo.isAfter(projectTime)) {
        throw new IllegalStateException(
            "Can't change " + timeChanged.toString() + "to after project " + timeChanged.toString());
      }
    }

    switch (timeChanged) {
      case START_TIME -> task.setStartDate(changeTo);
      case COMPLETED_TIME -> task.setCompletedDate(changeTo);
      case DEADLINE -> task.setDeadline(changeTo);
      default -> throw new IllegalStateException("unknown time type passed");
    }

    taskRepository.save(task);

    taskTimeChangeLogService.addEntry(
        new TaskTimeChangeLogRequest.AddEntry(
            task,
            reason,
            timeChanged.toString(),
            current,
            changeTo));
  }

  @Transactional
  public Map<String, String> changeDeadline(TaskRequest.UpdateTime request) {
    var task = taskRepository.findByIdAndIsDeleted(request.taskId(), false)
        .orElseThrow(() -> new EntityNotFoundException("Task not found"));

    changeTime(
        task,
        request.reason(),
        TimeChanged.DEADLINE,
        request.newTime());

    return Map.of("message", "Deadline updated");
  }

  @Transactional
  public Map<String, String> changeStartTime(TaskRequest.UpdateTime request) {
    var task = taskRepository.findByIdAndIsDeleted(request.taskId(), false)
        .orElseThrow(() -> new EntityNotFoundException("TAsk not found"));

    changeTime(
        task,
        request.reason(),
        TimeChanged.START_TIME,
        request.newTime());

    return Map.of("message", "start time updated");
  }

  @Transactional
  public Map<String, String> changeCompletionTime(TaskRequest.UpdateTime request) {
    var task = taskRepository.findByIdAndIsDeleted(request.taskId(), false)
        .orElseThrow(() -> new EntityNotFoundException("Task not found"));

    changeTime(
        task,
        request.reason(),
        TimeChanged.COMPLETED_TIME,
        request.newTime());

    return Map.of("message", "Completion time updated");
  }

  public Map<String, String> completeProject(UUID taskId) {
    var task = taskRepository.findByIdAndIsDeleted(taskId, false)
        .orElseThrow(() -> new EntityNotFoundException("Task not found"));

    task.setComplete(true);
    task.setCompletedDate(LocalDateTime.now());
    taskRepository.save(task);

    return Map.of("message", "Task completed");
  }

  public TaskResponse.Detail getDetail(UUID taskId) {
    var task = taskRepository.findByIdAndIsDeleted(taskId, false)
        .orElseThrow(() -> new EntityNotFoundException("Project not found"));

    return new TaskResponse.Detail(
        task.getId(),
        task.getName(),
        task.getDescription(),
        task.getScope(),
        task.getDeadline(),
        task.getStartDate(),
        task.getCompletedDate(),
        task.isComplete(),
        task.getCreatedDate(),
        userUtils.getUserIdAndUsernameMapped(task.getCreatedBy()),
        List.of(
            Map.of("id", task.getStatus().getId().toString()),
            Map.of("name", task.getStatus().getName())),
        List.of(
            Map.of("id", task.getPriority().getId().toString()),
            Map.of("name", task.getPriority().getName())));
  }

  public TaskResponse.Tasks getProjects(Pageable pageable) {
    var tasks = projectRepository.findAllByIsDeleted(false, pageable)
        .map(t -> new TaskResponse.Task(
            t.getId(),
            t.getName(),
            t.getStatus().getName(),
            t.getPriority().getName(),
            t.getDeadline(),
            t.isComplete()));

    return new TaskResponse.Tasks(
        tasks.getContent(),
        tasks.getTotalElements(),
        tasks.getTotalPages());
  }

}
