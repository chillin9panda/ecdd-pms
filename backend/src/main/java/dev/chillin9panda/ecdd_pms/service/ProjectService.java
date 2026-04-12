package dev.chillin9panda.ecdd_pms.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import dev.chillin9panda.ecdd_pms.enums.TimeChanged;
import dev.chillin9panda.ecdd_pms.model.Project;
import dev.chillin9panda.ecdd_pms.repository.ProjectPriorityRepository;
import dev.chillin9panda.ecdd_pms.repository.ProjectRepository;
import dev.chillin9panda.ecdd_pms.repository.ProjectStatusRepository;
import dev.chillin9panda.ecdd_pms.repository.TaskRepository;
import dev.chillin9panda.ecdd_pms.request.ProjectPriorityChangeLogRequest;
import dev.chillin9panda.ecdd_pms.request.ProjectRequest;
import dev.chillin9panda.ecdd_pms.request.ProjectStatusChangeLogRequest;
import dev.chillin9panda.ecdd_pms.request.ProjectTimeChangeLogRequest;
import dev.chillin9panda.ecdd_pms.response.ProjectResponse;
import dev.chillin9panda.ecdd_pms.util.SecurityUtil;
import dev.chillin9panda.ecdd_pms.util.UserUtils;
import jakarta.persistence.EntityNotFoundException;
import jakarta.transaction.Transactional;

/**
 * ProjectService
 */
@Service
public class ProjectService {
  private final ProjectRepository projectRepository;
  private final ProjectStatusRepository projectStatusRepository;
  private final ProjectStatusChangeLogService projectStatusChangeLogService;
  private final ProjectPriorityRepository projectPriorityRepository;
  private final ProjectPriorityChangeLogService projectPriorityChangeLogService;
  private final SecurityUtil securityUtil;
  private final UserUtils userUtils;
  private final ProjectTimeChangeLogService projectTimeChangeLogService;
  private final TaskRepository taskRepository;

  public ProjectService(
      ProjectPriorityChangeLogService projectPriorityChangeLogService,
      ProjectPriorityRepository projectPriorityRepository,
      ProjectRepository projectRepository,
      ProjectStatusChangeLogService projectStatusChangeLogService,
      ProjectStatusRepository projectStatusRepository,
      SecurityUtil securityUtil, UserUtils userUtils,
      ProjectTimeChangeLogService projectTimeChangeLogService,
      TaskRepository taskRepository) {
    this.projectRepository = projectRepository;
    this.projectStatusRepository = projectStatusRepository;
    this.projectStatusChangeLogService = projectStatusChangeLogService;
    this.projectPriorityRepository = projectPriorityRepository;
    this.projectPriorityChangeLogService = projectPriorityChangeLogService;
    this.securityUtil = securityUtil;
    this.userUtils = userUtils;
    this.projectTimeChangeLogService = projectTimeChangeLogService;
    this.taskRepository = taskRepository;
  }

  @Transactional
  public Map<String, String> createProject(ProjectRequest.Create request) {
    var projectPriority = projectPriorityRepository
        .findByIdAndIsDeleted(request.projectPriorityId(), false)
        .orElseThrow(() -> new EntityNotFoundException("Project priority not found"));

    var projectStatus = projectStatusRepository
        .findByIdAndIsDeleted(request.projectStatusId(), false)
        .orElseThrow(() -> new EntityNotFoundException("Project status not found"));

    var project = projectRepository.save(
        new Project(
            request.name(),
            request.description(),
            request.scope(),
            request.deadline(),
            securityUtil.getLoggedInUser(),
            projectPriority,
            projectStatus));

    projectPriorityChangeLogService.addEntry(
        new ProjectPriorityChangeLogRequest.AddEntry(
            project,
            "new project",
            null,
            projectPriority));

    projectStatusChangeLogService.AddEntry(
        new ProjectStatusChangeLogRequest.AddEntry(
            project,
            "new project",
            null,
            projectStatus));

    if (null != request.startDate()) {
      projectTimeChangeLogService.addEntry(
          new ProjectTimeChangeLogRequest.AddEntry(
              project,
              "New Project",
              TimeChanged.START_TIME.toString(),
              null,
              request.startDate()));
    }

    if (null != request.deadline()) {
      projectTimeChangeLogService.addEntry(
          new ProjectTimeChangeLogRequest.AddEntry(
              project,
              "New Project",
              TimeChanged.START_TIME.toString(),
              null,
              request.startDate()));
    }

    return Map.of("message", "Project created");
  }

  public Map<String, String> changeStatus(ProjectRequest.UpdateStatus request) {
    var project = projectRepository.findByIdAndIsDeleted(request.projectId(), false)
        .orElseThrow(() -> new EntityNotFoundException("Project not found"));

    if (project.isComplete()) {
      throw new IllegalStateException("Cannot update status for a completed project");
    }

    var oldStatus = project.getStatus();

    var newStatus = projectStatusRepository.findByIdAndIsDeleted(request.newStatusId(), false)
        .orElseThrow(() -> new EntityNotFoundException("Project not found"));

    if (oldStatus.equals(newStatus)) {
      throw new IllegalStateException("Cannot update status to itself");
    }

    project.setStatus(newStatus);
    projectRepository.save(project);

    projectStatusChangeLogService.AddEntry(
        new ProjectStatusChangeLogRequest.AddEntry(
            project,
            request.reason(),
            oldStatus,
            newStatus));

    return Map.of("message", "Project status updated");
  }

  public Map<String, String> changePriority(ProjectRequest.UpdatePriority request) {
    var project = projectRepository.findByIdAndIsDeleted(request.projectId(), false)
        .orElseThrow(() -> new EntityNotFoundException("Project not found"));

    if (project.isComplete()) {
      throw new IllegalStateException("Cannot update priority for a completed project");
    }

    var oldPriority = project.getPriority();

    var newPriority = projectPriorityRepository
        .findByIdAndIsDeleted(request.newPriorityId(), false)
        .orElseThrow(() -> new EntityNotFoundException("Project priority not found"));

    if (oldPriority.equals(newPriority)) {
      throw new IllegalStateException("Cannot update priority to itself");
    }

    project.setPriority(newPriority);
    projectRepository.save(project);

    projectPriorityChangeLogService.addEntry(
        new ProjectPriorityChangeLogRequest.AddEntry(
            project,
            request.reason(),
            oldPriority,
            newPriority));

    return Map.of("message", "Project priority updated");
  }

  /**
   * @param project
   * @param reason
   * @param timeChanged
   * @param changeTo
   * @implNote validate and save project datetimes
   */
  private void changeTime(Project project, String reason, TimeChanged timeChanged, LocalDateTime changeTo) {
    LocalDateTime current;

    switch (timeChanged) {
      case START_TIME -> current = project.getStartDate();
      case COMPLETED_TIME -> current = project.getCompletedDate();
      case DEADLINE -> current = project.getDeadline();
      default -> throw new IllegalStateException("unknown time type passed");
    }

    if (current.equals(changeTo)) {
      throw new IllegalStateException("Can't change time to itself");
    }

    switch (timeChanged) {
      case START_TIME -> project.setStartDate(changeTo);
      case COMPLETED_TIME -> project.setCompletedDate(changeTo);
      case DEADLINE -> project.setDeadline(changeTo);
      default -> throw new IllegalStateException("unknown time type passed");
    }

    projectRepository.save(project);

    projectTimeChangeLogService.addEntry(
        new ProjectTimeChangeLogRequest.AddEntry(
            project,
            reason,
            timeChanged.toString(),
            current,
            changeTo));
  }

  @Transactional
  public Map<String, String> changeDeadline(ProjectRequest.UpdateTime request) {
    var project = projectRepository.findByIdAndIsDeleted(request.projectId(), false)
        .orElseThrow(() -> new EntityNotFoundException("Project not found"));

    changeTime(
        project,
        request.reason(),
        TimeChanged.DEADLINE,
        request.newTime());

    return Map.of("message", "Deadline updated");
  }

  @Transactional
  public Map<String, String> changeStartTime(ProjectRequest.UpdateTime request) {
    var project = projectRepository.findByIdAndIsDeleted(request.projectId(), false)
        .orElseThrow(() -> new EntityNotFoundException("Project not found"));

    changeTime(
        project,
        request.reason(),
        TimeChanged.START_TIME,
        request.newTime());

    return Map.of("message", "start time updated");
  }

  @Transactional
  public Map<String, String> changeCompletionTime(ProjectRequest.UpdateTime request) {
    var project = projectRepository.findByIdAndIsDeleted(request.projectId(), false)
        .orElseThrow(() -> new EntityNotFoundException("Project not found"));

    changeTime(
        project,
        request.reason(),
        TimeChanged.COMPLETED_TIME,
        request.newTime());

    return Map.of("message", "Completion time updated");
  }

  public Map<String, String> completeProject(UUID projectId) {
    var project = projectRepository.findByIdAndIsDeleted(projectId, false)
        .orElseThrow(() -> new EntityNotFoundException("Project not found"));

    if (taskRepository.existsByProjectAndIsCompleteAndIsDeleted(project, false, false)) {
      throw new IllegalStateException("This project has incomplete tasks");
    }

    project.setComplete(true);
    project.setCompletedDate(LocalDateTime.now());
    projectRepository.save(project);

    return Map.of("message", "Project completed");
  }

  public Map<String, String> deleteProject(UUID projectId) {
    var project = projectRepository.findByIdAndIsDeleted(projectId, false)
        .orElseThrow(() -> new EntityNotFoundException("Project not found"));

    if (project.isComplete()) {
      throw new IllegalStateException("Cannot delete a completed project");
    }

    project.setDeleted(true);
    project.setDeletedDate(LocalDateTime.now());
    project.setDeletedBy(securityUtil.getLoggedInUser());
    projectRepository.save(project);

    return Map.of("message", "Project completed");
  }

  public ProjectResponse.Detail getDetail(UUID projectId) {
    var project = projectRepository.findByIdAndIsDeleted(projectId, false)
        .orElseThrow(() -> new EntityNotFoundException("Project not found"));

    return new ProjectResponse.Detail(
        project.getId(),
        project.getName(),
        project.getDescription(),
        project.getScope(),
        project.getDeadline(),
        project.getStartDate(),
        project.getCompletedDate(),
        project.isComplete(),
        project.getCreatedDate(),
        userUtils.getUserIdAndUsernameMapped(project.getCreatedBy()),
        List.of(
            Map.of("id", project.getStatus().getId().toString()),
            Map.of("name", project.getStatus().getName())),
        List.of(
            Map.of("id", project.getPriority().getId().toString()),
            Map.of("name", project.getPriority().getName())));
  }

  public ProjectResponse.Projects getProjects(Pageable pageable) {
    var projects = projectRepository.findAllByIsDeleted(false, pageable)
        .map(p -> new ProjectResponse.Project(
            p.getId(),
            p.getName(),
            p.getStatus().getName(),
            p.getPriority().getName(),
            p.getDeadline(),
            p.isComplete()));

    return new ProjectResponse.Projects(
        projects.getContent(),
        projects.getTotalElements(),
        projects.getTotalPages());
  }
}
