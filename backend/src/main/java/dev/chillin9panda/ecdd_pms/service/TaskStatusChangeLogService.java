package dev.chillin9panda.ecdd_pms.service;

import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import dev.chillin9panda.ecdd_pms.model.TaskStatusChangeLog;
import dev.chillin9panda.ecdd_pms.repository.TaskRepository;
import dev.chillin9panda.ecdd_pms.repository.TaskStatusChangeLogRepository;
import dev.chillin9panda.ecdd_pms.request.TaskStatusChangeLogRequest;
import dev.chillin9panda.ecdd_pms.response.TaskStatusChangeLogResponse;
import dev.chillin9panda.ecdd_pms.util.SecurityUtil;
import dev.chillin9panda.ecdd_pms.util.UserUtils;
import jakarta.persistence.EntityNotFoundException;

/**
 * TaskStatusChangeLogService
 */
@Service
public class TaskStatusChangeLogService {
  private final TaskStatusChangeLogRepository taskStatusChangeLogRepository;
  private final SecurityUtil securityUtil;
  private final UserUtils userUtils;
  private final TaskRepository taskRepository;

  public TaskStatusChangeLogService(
      SecurityUtil securityUtil,
      TaskStatusChangeLogRepository taskStatusChangeLogRepository,
      UserUtils userUtils,
      TaskRepository taskRepository) {
    this.taskStatusChangeLogRepository = taskStatusChangeLogRepository;
    this.securityUtil = securityUtil;
    this.userUtils = userUtils;
    this.taskRepository = taskRepository;
  }

  public void addEntry(TaskStatusChangeLogRequest.AddEntry request) {
    taskStatusChangeLogRepository.save(
        new TaskStatusChangeLog(
            request.task(),
            request.reason(),
            request.changedFrom(),
            request.changedTo(),
            securityUtil.getLoggedInUser()));
  }

  public TaskStatusChangeLogResponse.Logs getChangeLogs(UUID taskId, Pageable pageable) {
    var task = taskRepository.findByIdAndIsDeleted(taskId, false)
        .orElseThrow(() -> new EntityNotFoundException("Task not found"));

    var logs = taskStatusChangeLogRepository.findAllByTask(task, pageable)
        .map(l -> new TaskStatusChangeLogResponse.Log(
            l.getReason(),
            l.getChangedFrom().getName(),
            l.getChangedTo().getName(),
            userUtils.getUserIdAndUsernameMapped(l.getChangedBy())));

    return new TaskStatusChangeLogResponse.Logs(
        logs.getContent(),
        logs.getTotalElements(),
        logs.getTotalPages());
  }

}
