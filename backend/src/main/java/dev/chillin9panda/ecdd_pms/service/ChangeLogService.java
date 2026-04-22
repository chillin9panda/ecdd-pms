package dev.chillin9panda.ecdd_pms.service;

import java.time.LocalDateTime;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import dev.chillin9panda.ecdd_pms.model.ChangeLog;
import dev.chillin9panda.ecdd_pms.model.Project;
import dev.chillin9panda.ecdd_pms.model.Task;
import dev.chillin9panda.ecdd_pms.repository.ChangeLogRepository;
import dev.chillin9panda.ecdd_pms.repository.ProjectRepository;
import dev.chillin9panda.ecdd_pms.repository.TaskRepository;
import dev.chillin9panda.ecdd_pms.response.ChangeLogResponse;
import dev.chillin9panda.ecdd_pms.util.SecurityUtil;
import dev.chillin9panda.ecdd_pms.util.UserUtils;
import jakarta.persistence.EntityNotFoundException;

/**
 * ChangeLogService
 */
@Service
public class ChangeLogService {
  private final ChangeLogRepository changeLogRepository;
  private final SecurityUtil securityUtil;
  private final ProjectRepository projectRepository;
  private final TaskRepository taskRepository;
  private final UserUtils userUtils;

  public ChangeLogService(
      ChangeLogRepository changeLogRepository,
      SecurityUtil securityUtil,
      ProjectRepository projectRepository,
      TaskRepository taskRepository,
      UserUtils userUtils) {
    this.changeLogRepository = changeLogRepository;
    this.securityUtil = securityUtil;
    this.projectRepository = projectRepository;
    this.taskRepository = taskRepository;
    this.userUtils = userUtils;
  }

  protected void changeStatus(String reason, Task task, Project project, String oldStatus, String newStatus) {
    changeLogRepository.save(
        new ChangeLog(
            reason,
            task,
            project,
            oldStatus,
            newStatus,
            securityUtil.getLoggedInUser()));
  }

  protected void changePriority(String reason, Task task, Project project, String oldPriority, String newPriority) {
    changeLogRepository.save(
        new ChangeLog(
            reason,
            project,
            task,
            oldPriority,
            newPriority,
            securityUtil.getLoggedInUser()));
  }

  protected void changeTime(String reason, Task task, Project project, String changed, LocalDateTime oldTime,
      LocalDateTime newTime) {
    changeLogRepository.save(
        new ChangeLog(
            reason,
            task,
            project,
            changed,
            oldTime,
            newTime,
            securityUtil.getLoggedInUser()));

  }

  public ChangeLogResponse.TimeChangeLogs getProjectTimeLog(UUID projectId, Pageable pageable) {
    var project = projectRepository.findByIdAndIsDeleted(projectId, false)
        .orElseThrow(() -> new EntityNotFoundException("Project not found."));

    var logs = changeLogRepository.findAllByProjectAndNewTimeIsNotNull(project, pageable)
        .map(l -> new ChangeLogResponse.TimeChangeLog(
            null,
            projectId,
            l.getTimeChanged(),
            l.getReason(),
            l.getOldTime(),
            l.getNewTime(),
            l.getCreatedDate(),
            userUtils.getUserIdAndUsernameMapped(l.getCreatedBy())));

    return new ChangeLogResponse.TimeChangeLogs(
        logs.getContent(),
        logs.getTotalElements(),
        logs.getTotalPages());
  }

  public ChangeLogResponse.TimeChangeLogs getTaskTimeLog(UUID taskId, Pageable pageable) {
    var task = taskRepository.findByIdAndIsDeleted(taskId, false)
        .orElseThrow(() -> new EntityNotFoundException("Task not found."));

    var logs = changeLogRepository.findAllByTaskAndNewTimeIsNotNull(task, pageable)
        .map(l -> new ChangeLogResponse.TimeChangeLog(
            taskId,
            null,
            l.getTimeChanged(),
            l.getReason(),
            l.getOldTime(),
            l.getNewTime(),
            l.getCreatedDate(),
            userUtils.getUserIdAndUsernameMapped(l.getCreatedBy())));

    return new ChangeLogResponse.TimeChangeLogs(
        logs.getContent(),
        logs.getTotalElements(),
        logs.getTotalPages());
  }

  public ChangeLogResponse.SPChangeLogs getTaskPriorityLog(UUID taskId, Pageable pageable) {
    var task = taskRepository.findByIdAndIsDeleted(taskId, false)
        .orElseThrow(() -> new EntityNotFoundException("Task not found."));

    var logs = changeLogRepository.findAllByTaskAndNewPriorityIsNotNull(task, pageable)
        .map(l -> new ChangeLogResponse.SPChangeLog(
            taskId,
            null,
            l.getReason(),
            l.getOldPriority(),
            l.getNewPriority(),
            l.getCreatedDate(),
            userUtils.getUserIdAndUsernameMapped(l.getCreatedBy())));

    return new ChangeLogResponse.SPChangeLogs(
        logs.getContent(),
        logs.getTotalElements(),
        logs.getTotalPages());
  }

  public ChangeLogResponse.SPChangeLogs getTaskStatusLog(UUID taskId, Pageable pageable) {
    var task = taskRepository.findByIdAndIsDeleted(taskId, false)
        .orElseThrow(() -> new EntityNotFoundException("Task not found."));

    var logs = changeLogRepository.findAllByTaskAndNewStatusIsNotNull(task, pageable)
        .map(l -> new ChangeLogResponse.SPChangeLog(
            taskId,
            null,
            l.getReason(),
            l.getOldStatus(),
            l.getNewStatus(),
            l.getCreatedDate(),
            userUtils.getUserIdAndUsernameMapped(l.getCreatedBy())));

    return new ChangeLogResponse.SPChangeLogs(
        logs.getContent(),
        logs.getTotalElements(),
        logs.getTotalPages());
  }

  public ChangeLogResponse.SPChangeLogs getProjectStatusLog(UUID projectId, Pageable pageable) {
    var project = projectRepository.findByIdAndIsDeleted(projectId, false)
        .orElseThrow(() -> new EntityNotFoundException("Project not found."));

    var logs = changeLogRepository.findAllByProjectAndNewStatusIsNotNull(project, pageable)
        .map(l -> new ChangeLogResponse.SPChangeLog(
            projectId,
            null,
            l.getReason(),
            l.getOldStatus(),
            l.getNewStatus(),
            l.getCreatedDate(),
            userUtils.getUserIdAndUsernameMapped(l.getCreatedBy())));

    return new ChangeLogResponse.SPChangeLogs(
        logs.getContent(),
        logs.getTotalElements(),
        logs.getTotalPages());
  }
}
