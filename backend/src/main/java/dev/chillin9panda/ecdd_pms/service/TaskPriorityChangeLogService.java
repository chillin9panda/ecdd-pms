package dev.chillin9panda.ecdd_pms.service;

import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import dev.chillin9panda.ecdd_pms.model.TaskPriorityChangeLog;
import dev.chillin9panda.ecdd_pms.repository.TaskPriorityChangeLogRepository;
import dev.chillin9panda.ecdd_pms.repository.TaskRepository;
import dev.chillin9panda.ecdd_pms.request.TaskPriorityChangeLogRequest;
import dev.chillin9panda.ecdd_pms.response.TaskPriorityChangeLogResponse;
import dev.chillin9panda.ecdd_pms.util.SecurityUtil;
import dev.chillin9panda.ecdd_pms.util.UserUtils;
import jakarta.persistence.EntityNotFoundException;

/**
 * TaskPriorityChangeLogService
 */
@Service
public class TaskPriorityChangeLogService {
  private final TaskPriorityChangeLogRepository taskPriorityChangeLogRepository;
  private final SecurityUtil securityUtil;
  private final TaskRepository taskRepository;
  private final UserUtils userUtils;

  public TaskPriorityChangeLogService(
      SecurityUtil securityUtil,
      TaskPriorityChangeLogRepository taskPriorityChangeLogRepository,
      TaskRepository taskRepository,
      UserUtils userUtils) {
    this.taskPriorityChangeLogRepository = taskPriorityChangeLogRepository;
    this.securityUtil = securityUtil;
    this.taskRepository = taskRepository;
    this.userUtils = userUtils;
  }

  public void addEntry(TaskPriorityChangeLogRequest.AddEntry request) {
    taskPriorityChangeLogRepository.save(
        new TaskPriorityChangeLog(
            request.task(),
            request.reason(),
            request.changedFrom(),
            request.changedTo(),
            securityUtil.getLoggedInUser()));
  }

  public TaskPriorityChangeLogResponse.Logs getLogs(UUID taskId, Pageable pageable) {
    var task = taskRepository.findByIdAndIsDeleted(taskId, false)
        .orElseThrow(() -> new EntityNotFoundException("Task not found"));

    var logs = taskPriorityChangeLogRepository.findAllByTask(task, pageable)
        .map(l -> new TaskPriorityChangeLogResponse.Log(
            l.getReason(),
            l.getChangedFrom().getName(),
            l.getChangedTo().getName(),
            userUtils.getUserIdAndUsernameMapped(l.getChangedBy())));

    return new TaskPriorityChangeLogResponse.Logs(
        logs.getContent(),
        logs.getTotalElements(),
        logs.getTotalPages());
  }
}
