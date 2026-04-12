package dev.chillin9panda.ecdd_pms.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import dev.chillin9panda.ecdd_pms.model.ProjectAssignedType;
import dev.chillin9panda.ecdd_pms.model.ProjectType;
import dev.chillin9panda.ecdd_pms.repository.ProjectAssignedTypeRepository;
import dev.chillin9panda.ecdd_pms.repository.ProjectRepository;
import dev.chillin9panda.ecdd_pms.repository.ProjectTypeRepository;
import dev.chillin9panda.ecdd_pms.request.ProjectAssignedTypeRequest;
import dev.chillin9panda.ecdd_pms.response.ProjectAssignedTypeResponse;
import dev.chillin9panda.ecdd_pms.util.SecurityUtil;
import dev.chillin9panda.ecdd_pms.util.UserUtils;
import jakarta.persistence.EntityNotFoundException;

/**
 * ProjectAssignedTypeService
 */
@Service
public class ProjectAssignedTypeService {
  private final ProjectAssignedTypeRepository projectAssignedTypeRepository;
  private final ProjectTypeRepository projectTypeRepository;
  private final ProjectRepository projectRepository;
  private final SecurityUtil securityUtil;
  private final UserUtils userUtils;

  public ProjectAssignedTypeService(
      ProjectAssignedTypeRepository projectAssignedTypeRepository,
      ProjectRepository projectRepository,
      ProjectTypeRepository projectTypeRepository,
      SecurityUtil securityUtil,
      UserUtils userUtils) {
    this.projectAssignedTypeRepository = projectAssignedTypeRepository;
    this.projectTypeRepository = projectTypeRepository;
    this.projectRepository = projectRepository;
    this.securityUtil = securityUtil;
    this.userUtils = userUtils;
  }

  public Map<String, String> assignType(ProjectAssignedTypeRequest.Assign request) {
    var project = projectRepository.findByIdAndIsDeleted(request.projectId(), false)
        .orElseThrow(() -> new EntityNotFoundException("Project not found"));

    if (project.isComplete()) {
      throw new IllegalStateException("Cannot assign a type to a completed project");
    }

    var projectType = projectTypeRepository.findByIdAndIsDeleted(request.projectTypeId(), false)
        .orElseThrow(() -> new EntityNotFoundException("Project type not found"));

    if (projectAssignedTypeRepository
        .existsByProjectAndProjectTypeAndIsRemoved(project, projectType, false)) {
      throw new IllegalStateException("Project type already assigned to project");
    }

    projectAssignedTypeRepository.save(
        new ProjectAssignedType(
            project,
            projectType,
            securityUtil.getLoggedInUser()));

    return Map.of("message", "Project type assigned");
  }

  public Map<String, String> removeType(UUID projectAssignedTypeId) {
    var projectAssignedType = projectAssignedTypeRepository.findByIdAndIsRemoved(projectAssignedTypeId, false)
        .orElseThrow(() -> new EntityNotFoundException("project assigned type not found"));

    projectAssignedType.setRemoved(true);
    projectAssignedType.setRemovedDate(LocalDateTime.now());
    projectAssignedType.setRemovedBy(securityUtil.getLoggedInUser());
    projectAssignedTypeRepository.save(projectAssignedType);

    return Map.of("message", "Project type removed");
  }

  protected void onTypeDelete(ProjectType projectType) {
    var assignedTypes = projectAssignedTypeRepository.findAllByProjectTypeAndIsRemoved(projectType, false);

    if (assignedTypes.isEmpty()) {
      return;
    }

    for (var assignedType : assignedTypes) {
      assignedType.setRemoved(true);
      assignedType.setRemovedDate(LocalDateTime.now());
      assignedType.setRemovedBy(securityUtil.getLoggedInUser());
      projectAssignedTypeRepository.save(assignedType);
    }
  }

  public ProjectAssignedTypeResponse.AssignedTypes getAssignedTypes(UUID projectId, Pageable pageable) {
    var project = projectRepository.findByIdAndIsDeleted(projectId, false)
        .orElseThrow(() -> new EntityNotFoundException("Project not found"));

    var assignedTypes = projectAssignedTypeRepository.findAllByProjectAndIsRemoved(project, false, pageable)
        .map(a -> new ProjectAssignedTypeResponse.AssignedType(
            a.getId(),
            List.of(
                Map.of("name", a.getProjectType().getName()),
                Map.of("description", a.getProjectType().getDescription())),
            a.getAssignedDate(),
            userUtils.getUserIdAndUsernameMapped(a.getAssignedBy())));

    return new ProjectAssignedTypeResponse.AssignedTypes(
        assignedTypes.getContent(),
        assignedTypes.getTotalElements(),
        assignedTypes.getTotalPages());
  }

}
