package dev.chillin9panda.ecdd_pms.service;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import dev.chillin9panda.ecdd_pms.model.TaskStatus;
import dev.chillin9panda.ecdd_pms.repository.TaskStatusRepository;
import dev.chillin9panda.ecdd_pms.request.TaskStatusRequest;
import dev.chillin9panda.ecdd_pms.response.TaskStatusResponse;
import dev.chillin9panda.ecdd_pms.util.SecurityUtil;
import dev.chillin9panda.ecdd_pms.util.UserUtils;
import jakarta.persistence.EntityNotFoundException;

/**
 * TaskStatusService
 */
@Service
public class TaskStatusService {
  private final TaskStatusRepository taskStatusRepository;
  private final SecurityUtil securityUtil;
  private final UserUtils userUtils;

  public TaskStatusService(SecurityUtil securityUtil, TaskStatusRepository taskStatusRepository, UserUtils userUtils) {
    this.taskStatusRepository = taskStatusRepository;
    this.securityUtil = securityUtil;
    this.userUtils = userUtils;
  }

  public Map<String, String> create(TaskStatusRequest.Create request) {
    if (taskStatusRepository.existsByNameAndIsDeleted(request.name(), false)) {
      throw new IllegalStateException("Task status already exists");
    }

    taskStatusRepository.save(
        new TaskStatus(
            request.name(),
            request.description(),
            securityUtil.getLoggedInUser()));

    return Map.of("message", "Task status created");
  }

  public Map<String, String> delete(UUID taskStatusId) {
    var status = taskStatusRepository.findByIdAndIsDeleted(taskStatusId, false)
        .orElseThrow(() -> new EntityNotFoundException("Task status not found"));

    status.setDeleted(true);
    status.setDeletedBy(securityUtil.getLoggedInUser());
    status.setDeletedDate(LocalDateTime.now());
    taskStatusRepository.save(status);

    return Map.of("message", "Task status deleted");
  }

  public TaskStatusResponse.Statuses getStatuses(Pageable pageable) {
    var statuses = taskStatusRepository.findAllByIsDeleted(false, pageable)
        .map(p -> new TaskStatusResponse.Status(
            p.getId(),
            p.getName(),
            p.getDescription(),
            p.getCreatedDate(),
            userUtils.getUserIdAndUsernameMapped(p.getCreatedBy())));

    return new TaskStatusResponse.Statuses(
        statuses.getContent(),
        statuses.getTotalElements(),
        statuses.getTotalPages());
  }

  public TaskStatusResponse.StatusesMinimal getStatuses() {
    return new TaskStatusResponse.StatusesMinimal(
        taskStatusRepository.findAllByIsDeleted(false)
            .stream()
            .map(p -> new TaskStatusResponse.StatusMinimal(
                p.getId(),
                p.getName()))
            .toList());
  }
}
