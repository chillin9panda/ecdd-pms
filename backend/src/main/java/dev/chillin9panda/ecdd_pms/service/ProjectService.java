package dev.chillin9panda.ecdd_pms.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import dev.chillin9panda.ecdd_pms.enums.TimeChanged;
import dev.chillin9panda.ecdd_pms.model.Project;
import dev.chillin9panda.ecdd_pms.repository.ProjectRepository;
import dev.chillin9panda.ecdd_pms.repository.TaskRepository;
import dev.chillin9panda.ecdd_pms.request.ProjectRequest;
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
  private final SecurityUtil securityUtil;
  private final UserUtils userUtils;
  private final TaskRepository taskRepository;
  private final ChangeLogService changeLogService;
  private final ProjectBeneficiaryService projectBeneficiaryService;
  private final ProjectBudgetEntryService projectBudgetEntryService;

  public ProjectService(
      ProjectRepository projectRepository,
      SecurityUtil securityUtil,
      UserUtils userUtils,
      TaskRepository taskRepository,
      ChangeLogService changeLogService,
      ProjectBeneficiaryService projectBeneficiaryService,
      ProjectBudgetEntryService projectBudgetEntryService) {
    this.projectRepository = projectRepository;
    this.securityUtil = securityUtil;
    this.userUtils = userUtils;
    this.taskRepository = taskRepository;
    this.changeLogService = changeLogService;
    this.projectBeneficiaryService = projectBeneficiaryService;
    this.projectBudgetEntryService = projectBudgetEntryService;
  }

  @Transactional
  public Map<String, String> createProject(ProjectRequest.Create request) {
    var project = projectRepository.save(
        new Project(
            request.name(),
            request.description(),
            request.scope(),
            request.deadline(),
            securityUtil.getLoggedInUser(),
            request.projectStatus()));

    changeLogService.changeStatus("New project", null, project, null, request.projectStatus());

    if (null != request.startDate()) {
      changeLogService.changeTime("New Project", null, project, TimeChanged.START_TIME.toString(), null,
          request.startDate());
    }

    if (null != request.deadline()) {
      changeLogService.changeTime("New Project", null, project, TimeChanged.DEADLINE.toString(), null,
          request.deadline());
    }

    return Map.of("message", "Project created", "projectId", project.getId().toString());
  }

  public Map<String, String> changeStatus(ProjectRequest.UpdateStatus request) {
    var project = projectRepository.findByIdAndIsDeleted(request.projectId(), false)
        .orElseThrow(() -> new EntityNotFoundException("Project not found"));

    if (project.isComplete()) {
      throw new IllegalStateException("Cannot update status for a completed project");
    }

    var oldStatus = project.getStatus();

    var newStatus = request.newStatus();

    if (oldStatus.equals(newStatus)) {
      throw new IllegalStateException("Cannot update status to itself");
    }

    project.setStatus(newStatus);
    projectRepository.save(project);

    changeLogService.changeStatus(request.reason(), null, project, oldStatus, newStatus);

    return Map.of("message", "Project status updated");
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

    changeLogService.changeTime(reason, null, project, timeChanged.toString(), current, changeTo);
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
  public Map<String, String> completeProject(UUID projectId) {
    var project = projectRepository.findByIdAndIsDeleted(projectId, false)
        .orElseThrow(() -> new EntityNotFoundException("Project not found"));

    if (taskRepository.existsByProjectAndIsCompleteAndIsDeleted(project, false, false)) {
      throw new IllegalStateException("This project has incomplete tasks");
    }

    var oldStatus = project.getStatus();
    var completed = "Completed";

    project.setComplete(true);
    project.setStatus(completed);
    project.setCompletedDate(LocalDateTime.now());
    projectRepository.save(project);

    changeLogService.changeStatus("Project completion", null, project, oldStatus, completed);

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
        project.getStatus());
  }

  public ProjectResponse.Projects getProjects(Pageable pageable) {
    var projects = projectRepository.findAllByIsDeleted(false, pageable)
        .map(p -> new ProjectResponse.Project(
            p.getId(),
            p.getName(),
            p.getStatus(),
            p.getDeadline(),
            p.isComplete()));

    return new ProjectResponse.Projects(
        projects.getContent(),
        projects.getTotalElements(),
        projects.getTotalPages());
  }

  public ProjectResponse.ProjectsMinimal getProjects() {
    var projects = projectRepository.findAllByIsDeleted(false)
        .stream()
        .map(p -> new ProjectResponse.ProjectMinimal(
            p.getId(),
            p.getName()))
        .toList();

    return new ProjectResponse.ProjectsMinimal(projects);
  }

  public int getProjectCountByCompleted(boolean isCompleted) {
    return projectRepository.countByIsCompleteAndIsDeleted(isCompleted, false);
  }

  public int getProjectCountByStatus(String status) {
    var statuses = List.of("Active", "Planned");
    if (!statuses.contains(status)) {
      throw new IllegalArgumentException("Invalid status provided");
    }
    return projectRepository.countByStatusAndIsDeleted(status, false);
  }

  public ProjectResponse.RecentProjects getRecentProjects(Pageable pageable) {
    var projects = projectRepository.findAllByIsDeletedOrderByCreatedDateDesc(false, pageable)
        .map(p -> new ProjectResponse.RecentProject(
            p.getId(),
            p.getName(),
            projectBeneficiaryService.getCountByProject(p.getId()),
            p.getStatus(),
            projectBudgetEntryService.getAvailableProjectBudget(p.getId()),
            p.getDeadline()));

    return new ProjectResponse.RecentProjects(
        projects.getContent(),
        projects.getTotalElements(),
        projects.getTotalPages());
  }
}
