package dev.chillin9panda.ecdd_pms.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import dev.chillin9panda.ecdd_pms.exception.DuplicateEntryException;
import dev.chillin9panda.ecdd_pms.model.ProjectStatus;
import dev.chillin9panda.ecdd_pms.repository.ProjectStatusRepository;
import dev.chillin9panda.ecdd_pms.request.ProjectStatusRequest;
import dev.chillin9panda.ecdd_pms.response.ProjectStatusResponse;
import dev.chillin9panda.ecdd_pms.util.SecurityUtil;
import jakarta.persistence.EntityNotFoundException;

/**
 * ProjectStatusService
 */
@Service
public class ProjectStatusService {
  private final ProjectStatusRepository projectStatusRepository;
  private final SecurityUtil securityUtil;

  public ProjectStatusService(
      ProjectStatusRepository projectStatusRepository,
      SecurityUtil securityUtil) {
    this.projectStatusRepository = projectStatusRepository;
    this.securityUtil = securityUtil;
  }

  public Map<String, String> createStatus(ProjectStatusRequest.Create request) {
    if (projectStatusRepository.existsByNameAndIsDeleted(request.name(), false)) {
      throw new DuplicateEntryException("Project status already exists.");
    }
    projectStatusRepository.save(
        new ProjectStatus(
            request.name(),
            request.description(),
            securityUtil.getLoggedInUser()));

    return Map.of("message", "Project status created");

  }

  public Map<String, String> deleteStatus(UUID statusId) {
    var status = projectStatusRepository.findByIdAndIsDeleted(statusId, false)
        .orElseThrow(() -> new EntityNotFoundException("Project Priority not found"));

    status.setDeleted(true);
    status.setDeletedBy(securityUtil.getLoggedInUser());
    status.setDeletedDate(LocalDateTime.now());
    projectStatusRepository.save(status);

    return Map.of("message", "Project priority deleted");
  }

  public ProjectStatusResponse.Statuses getStatuses(Pageable pageable) {
    var statuses = projectStatusRepository.findAllByIsDeleted(false, pageable)
        .map(s -> new ProjectStatusResponse.Status(
            s.getId(),
            s.getName(),
            s.getDescription(),
            s.getCreatedDate(),
            List.of(
                Map.of("id", s.getCreatedBy().getId().toString()),
                Map.of("username", s.getCreatedBy().getUsername()))));

    return new ProjectStatusResponse.Statuses(
        statuses.getContent(),
        statuses.getTotalElements(),
        statuses.getTotalPages());
  }

  public ProjectStatusResponse.StatusesMinimal getStatuses() {
    return new ProjectStatusResponse.StatusesMinimal(
        projectStatusRepository.findAllByIsDeleted(false)
            .stream()
            .map(s -> new ProjectStatusResponse.StatusMinimal(
                s.getId(),
                s.getName()))
            .toList());
  }
}
