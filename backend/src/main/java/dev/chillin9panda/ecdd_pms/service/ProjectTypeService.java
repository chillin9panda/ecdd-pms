package dev.chillin9panda.ecdd_pms.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import dev.chillin9panda.ecdd_pms.exception.DuplicateEntryException;
import dev.chillin9panda.ecdd_pms.model.ProjectType;
import dev.chillin9panda.ecdd_pms.repository.ProjectTypeRepository;
import dev.chillin9panda.ecdd_pms.request.ProjectTypeRequest;
import dev.chillin9panda.ecdd_pms.response.ProjectTypeResponse;
import dev.chillin9panda.ecdd_pms.util.SecurityUtil;
import jakarta.persistence.EntityNotFoundException;

/**
 * ProjectTypeService
 */
@Service
public class ProjectTypeService {
  private final ProjectTypeRepository projectTypeRepository;
  private final SecurityUtil securityUtil;
  private final ProjectAssignedTypeService projectAssignedTypeService;

  public ProjectTypeService(
      ProjectTypeRepository projectTypeRepository,
      SecurityUtil securityUtil,
      ProjectAssignedTypeService projectAssignedTypeService) {
    this.projectTypeRepository = projectTypeRepository;
    this.securityUtil = securityUtil;
    this.projectAssignedTypeService = projectAssignedTypeService;
  }

  public Map<String, String> createType(ProjectTypeRequest.Create request) {
    if (projectTypeRepository.existsByNameAndIsDeleted(request.name(), false)) {
      throw new DuplicateEntryException("Project type " + request.name() + " already exists");
    }

    projectTypeRepository.save(
        new ProjectType(
            request.name(),
            request.description(),
            securityUtil.getLoggedInUser()));

    return Map.of("message", "Project type created");
  }

  public Map<String, String> deleteType(UUID projectTypeId) {
    var projectType = projectTypeRepository.findByIdAndIsDeleted(projectTypeId, false)
        .orElseThrow(() -> new EntityNotFoundException("Project type not found"));

    projectType.setDeleted(true);
    projectType.setDeletedBy(securityUtil.getLoggedInUser());
    projectType.setDeletedDate(LocalDateTime.now());
    projectTypeRepository.save(projectType);

    projectAssignedTypeService.onTypeDelete(projectType);

    return Map.of("message", "Project type deleted");
  }

  public ProjectTypeResponse.ProjectTypes getTypes(Pageable pageable) {
    var types = projectTypeRepository.findAllByIsDeleted(false, pageable)
        .map(t -> new ProjectTypeResponse.ProjectType(
            t.getId(),
            t.getName(),
            t.getDescription(),
            t.getCreatedDate(),
            List.of(
                Map.of("id", t.getCreatedBy().getId().toString()),
                Map.of("username", t.getCreatedBy().getUsername()))));

    return new ProjectTypeResponse.ProjectTypes(
        types.getContent(),
        types.getTotalElements(),
        types.getTotalPages());
  }

  public ProjectTypeResponse.ProjectTypesMinimal getTypesMinimal() {
    var types = projectTypeRepository.findAllByIsDeleted(false)
        .stream()
        .map(t -> new ProjectTypeResponse.ProjectTypeMinimal(
            t.getId(),
            t.getName()))
        .toList();

    return new ProjectTypeResponse.ProjectTypesMinimal(types);
  }
}
