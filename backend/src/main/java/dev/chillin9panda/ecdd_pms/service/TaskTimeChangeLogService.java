package dev.chillin9panda.ecdd_pms.service;

import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import dev.chillin9panda.ecdd_pms.model.TaskTimeChangeLog;
import dev.chillin9panda.ecdd_pms.repository.TaskRepository;
import dev.chillin9panda.ecdd_pms.repository.TaskTimeChangeLogRepository;
import dev.chillin9panda.ecdd_pms.request.TaskTimeChangeLogRequest;
import dev.chillin9panda.ecdd_pms.response.TaskTimeChangeLogResponse;
import dev.chillin9panda.ecdd_pms.util.SecurityUtil;
import dev.chillin9panda.ecdd_pms.util.UserUtils;
import jakarta.persistence.EntityNotFoundException;

/**
 * TaskTimeChangeLogService
 */
@Service
public class TaskTimeChangeLogService {
  private final TaskTimeChangeLogRepository taskTimeChangeLogRepository;
  private final SecurityUtil securityUtil;
  private final TaskRepository taskRepository;
  private final UserUtils userUtils;

  public TaskTimeChangeLogService(
      SecurityUtil securityUtil,
      TaskRepository taskRepository,
      TaskTimeChangeLogRepository taskTimeChangeLogRepository,
      UserUtils userUtils) {
    this.taskTimeChangeLogRepository = taskTimeChangeLogRepository;
    this.securityUtil = securityUtil;
    this.taskRepository = taskRepository;
    this.userUtils = userUtils;
  }

  public void addEntry(TaskTimeChangeLogRequest.AddEntry request) {
    taskTimeChangeLogRepository.save(
        new TaskTimeChangeLog(
            request.task(),
            request.reason(),
            request.changed(),
            request.changedFrom(),
            request.changedTo(),
            securityUtil.getLoggedInUser()));
  }

  public TaskTimeChangeLogResponse.Logs getLogs(UUID taskId, Pageable pageable) {
    var task = taskRepository.findByIdAndIsDeleted(taskId, false)
        .orElseThrow(() -> new EntityNotFoundException("Task not found"));

    var logs = taskTimeChangeLogRepository.findAllByTask(task, pageable)
        .map(l -> new TaskTimeChangeLogResponse.Log(
            l.getReason(),
            l.getChanged(),
            l.getChangedFrom(),
            l.getChangedTo(),
            userUtils.getUserIdAndUsernameMapped(l.getChangedBy())));

    return new TaskTimeChangeLogResponse.Logs(
        logs.getContent(),
        logs.getTotalElements(),
        logs.getTotalPages());
  }
}
