package dev.chillin9panda.ecdd_pms.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import dev.chillin9panda.ecdd_pms.model.ChangeLog;
import dev.chillin9panda.ecdd_pms.model.Project;
import dev.chillin9panda.ecdd_pms.model.Task;
import dev.chillin9panda.ecdd_pms.repository.ChangeLogRepository;
import dev.chillin9panda.ecdd_pms.response.ChangeLogResponse;
import dev.chillin9panda.ecdd_pms.util.SecurityUtil;
import dev.chillin9panda.ecdd_pms.util.UserUtils;

/**
 * ChangeLogService
 */
@Service
public class ChangeLogService {
  private final ChangeLogRepository changeLogRepository;
  private final SecurityUtil securityUtil;
  private final UserUtils userUtils;

  public ChangeLogService(
      ChangeLogRepository changeLogRepository,
      SecurityUtil securityUtil,
      UserUtils userUtils) {
    this.changeLogRepository = changeLogRepository;
    this.securityUtil = securityUtil;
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

  public ChangeLogResponse.TimeChangeLogs getProjectTimeLog(Pageable pageable) {
    var logs = changeLogRepository.findAllByProjectIsNotNullAndNewTimeIsNotNull(pageable)
        .map(l -> new ChangeLogResponse.TimeChangeLog(
            null,
            List.of(
                Map.of("projectId", l.getProject().getId().toString()),
                Map.of("projectName", l.getProject().getName())),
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

  public ChangeLogResponse.TimeChangeLogs getTaskTimeLog(Pageable pageable) {

    var logs = changeLogRepository.findAllByTaskIsNotNullAndNewTimeIsNotNull(pageable)
        .map(l -> new ChangeLogResponse.TimeChangeLog(
            List.of(
                Map.of("taskId", l.getTask().getId().toString()),
                Map.of("taskName", l.getTask().getName())),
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

  public ChangeLogResponse.SPChangeLogs getTaskPriorityLog(Pageable pageable) {

    var logs = changeLogRepository.findAllByTaskIsNotNullAndNewPriorityIsNotNull(pageable)
        .map(l -> new ChangeLogResponse.SPChangeLog(
            List.of(
                Map.of("taskId", l.getTask().getId().toString()),
                Map.of("taskName", l.getTask().getName())),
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

  public ChangeLogResponse.SPChangeLogs getTaskStatusLog(Pageable pageable) {

    var logs = changeLogRepository.findAllByTaskIsNotNullAndNewStatusIsNotNull(pageable)
        .map(l -> new ChangeLogResponse.SPChangeLog(
            List.of(
                Map.of("taskId", l.getTask().getId().toString()),
                Map.of("taskName", l.getTask().getName())),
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

  public ChangeLogResponse.SPChangeLogs getProjectStatusLog(Pageable pageable) {

    var logs = changeLogRepository.findAllByProjectIsNotNullAndNewStatusIsNotNull(pageable)
        .map(l -> new ChangeLogResponse.SPChangeLog(
            null,
            List.of(
                Map.of("projectId", l.getProject().getId().toString()),
                Map.of("projectName", l.getProject().getName())),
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
