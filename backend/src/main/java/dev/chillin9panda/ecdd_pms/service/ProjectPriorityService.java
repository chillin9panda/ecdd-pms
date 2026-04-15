package dev.chillin9panda.ecdd_pms.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import dev.chillin9panda.ecdd_pms.exception.DuplicateEntryException;
import dev.chillin9panda.ecdd_pms.model.ProjectPriority;
import dev.chillin9panda.ecdd_pms.repository.ProjectPriorityRepository;
import dev.chillin9panda.ecdd_pms.request.ProjectPriorityRequest;
import dev.chillin9panda.ecdd_pms.response.ProjectPriorityResponse;
import dev.chillin9panda.ecdd_pms.util.SecurityUtil;
import jakarta.persistence.EntityNotFoundException;

/**
 * ProjectPriorityService
 */
@Service
public class ProjectPriorityService {
  private final ProjectPriorityRepository projectPriorityRepository;
  private final SecurityUtil securityUtil;

  public ProjectPriorityService(
      SecurityUtil securityUtil,
      ProjectPriorityRepository projectPriorityRepository) {
    this.projectPriorityRepository = projectPriorityRepository;
    this.securityUtil = securityUtil;
  }

  public Map<String, String> createPriority(ProjectPriorityRequest.Create request) {
    if (projectPriorityRepository
        .existsByNameAndIsDeleted(request.name(), false)) {
      throw new DuplicateEntryException("Project priority already exists.");
    }

    projectPriorityRepository.save(
        new ProjectPriority(
            request.name(),
            request.description(),
            securityUtil.getLoggedInUser()));

    return Map.of("message", "Project priority created");
  }

  public Map<String, String> deletePriority(UUID priorityId) {
    var priority = projectPriorityRepository.findByIdAndIsDeleted(priorityId, false)
        .orElseThrow(() -> new EntityNotFoundException("Project Priority not found"));

    priority.setDeleted(true);
    priority.setDeletedBy(securityUtil.getLoggedInUser());
    priority.setDeletedDate(LocalDateTime.now());
    projectPriorityRepository.save(priority);

    return Map.of("message", "Project priority deleted");
  }

  public ProjectPriorityResponse.Priorities getProrities(Pageable pageable) {
    var priorities = projectPriorityRepository.findAllByIsDeleted(false, pageable)
        .map(p -> new ProjectPriorityResponse.Priority(
            p.getId(),
            p.getName(),
            p.getDescription(),
            p.getCreatedDate(),
            List.of(
                Map.of("id", p.getCreatedBy().getId().toString()),
                Map.of("username", p.getCreatedBy().getUsername()))));

    return new ProjectPriorityResponse.Priorities(
        priorities.getContent(),
        priorities.getTotalElements(),
        priorities.getTotalPages());
  }

  public ProjectPriorityResponse.PrioritiesMinimal getProrities() {
    var priorities = projectPriorityRepository.findAllByIsDeleted(false)
        .stream()
        .map(p -> new ProjectPriorityResponse.PriorityMinimal(
            p.getId(),
            p.getName()))
        .toList();

    return new ProjectPriorityResponse.PrioritiesMinimal(priorities);
  }
}
