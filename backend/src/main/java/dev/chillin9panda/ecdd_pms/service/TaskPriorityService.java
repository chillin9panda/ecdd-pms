package dev.chillin9panda.ecdd_pms.service;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import dev.chillin9panda.ecdd_pms.model.TaskPriority;
import dev.chillin9panda.ecdd_pms.repository.TaskPriorityRepository;
import dev.chillin9panda.ecdd_pms.request.TaskPriorityRequest;
import dev.chillin9panda.ecdd_pms.response.TaskPriorityResponse;
import dev.chillin9panda.ecdd_pms.util.SecurityUtil;
import dev.chillin9panda.ecdd_pms.util.UserUtils;
import jakarta.persistence.EntityNotFoundException;

/**
 * TaskPriorityService
 */
@Service
public class TaskPriorityService {
  private final TaskPriorityRepository taskPriorityRepository;
  private final SecurityUtil securityUtil;
  private final UserUtils userUtils;

  public TaskPriorityService(
      SecurityUtil securityUtil,
      TaskPriorityRepository taskPriorityRepository,
      UserUtils userUtils) {
    this.taskPriorityRepository = taskPriorityRepository;
    this.securityUtil = securityUtil;
    this.userUtils = userUtils;
  }

  public Map<String, String> create(TaskPriorityRequest.Create request) {
    if (taskPriorityRepository.existsByNameAndIsDeleted(request.name(), false)) {
      throw new IllegalStateException("Task priority already exists");
    }

    taskPriorityRepository.save(
        new TaskPriority(
            request.name(),
            request.description(),
            securityUtil.getLoggedInUser()));

    return Map.of("message", "Task priority created");
  }

  public Map<String, String> delete(UUID taskPriorityId) {
    var priority = taskPriorityRepository.findByIdAndIsDeleted(taskPriorityId, false)
        .orElseThrow(() -> new EntityNotFoundException("Task pririty not found"));

    priority.setDeleted(true);
    priority.setDeletedBy(securityUtil.getLoggedInUser());
    priority.setDeletedDate(LocalDateTime.now());
    taskPriorityRepository.save(priority);

    return Map.of("message", "Task priority deleted");
  }

  public TaskPriorityResponse.Priorities getPriorities(Pageable pageable) {
    var priorities = taskPriorityRepository.findAllByIsDeleted(false, pageable)
        .map(p -> new TaskPriorityResponse.Priority(
            p.getId(),
            p.getName(),
            p.getDescription(),
            p.getCreatedDate(),
            userUtils.getUserIdAndUsernameMapped(p.getCreatedBy())));

    return new TaskPriorityResponse.Priorities(
        priorities.getContent(),
        priorities.getTotalElements(),
        priorities.getTotalPages());
  }

  public TaskPriorityResponse.PrioritiesMinimal getPriorities() {
    return new TaskPriorityResponse.PrioritiesMinimal(
        taskPriorityRepository.findAllByIsDeleted(false)
            .stream()
            .map(p -> new TaskPriorityResponse.PriorityMinimal(
                p.getId(),
                p.getName()))
            .toList());
  }
}
