package dev.chillin9panda.ecdd_pms.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import dev.chillin9panda.ecdd_pms.enums.BudgetEntryType;
import dev.chillin9panda.ecdd_pms.model.Project;
import dev.chillin9panda.ecdd_pms.model.ProjectBudgetEntry;
import dev.chillin9panda.ecdd_pms.repository.ProjectBudgetEntryRepository;
import dev.chillin9panda.ecdd_pms.repository.ProjectRepository;
import dev.chillin9panda.ecdd_pms.repository.TaskRepository;
import dev.chillin9panda.ecdd_pms.request.ProjectBudgetEntryRequest;
import dev.chillin9panda.ecdd_pms.response.ProjectBudgetEntryResponse;
import dev.chillin9panda.ecdd_pms.util.BudgetUtil;
import dev.chillin9panda.ecdd_pms.util.SecurityUtil;
import dev.chillin9panda.ecdd_pms.util.UserUtils;
import jakarta.persistence.EntityNotFoundException;
import jakarta.transaction.Transactional;

/**
 * ProjectBudgetEntryService
 */
@Service
public class ProjectBudgetEntryService {
  private final ProjectBudgetEntryRepository projectBudgetEntryRepository;
  private final ProjectRepository projectRepository;
  private final TaskRepository taskRepository;
  private final SecurityUtil securityUtil;
  private final UserUtils userUtils;
  private final BudgetUtil budgetUtil;
  private final TaskBudgetEntryService taskBudgetEntryService;

  public ProjectBudgetEntryService(
      ProjectRepository projectRepository,
      SecurityUtil securityUtil,
      UserUtils userUtils,
      ProjectBudgetEntryRepository projectBudgetEntryRepository,
      BudgetUtil budgetUtil,
      TaskRepository taskRepository,
      TaskBudgetEntryService taskBudgetEntryService) {
    this.projectBudgetEntryRepository = projectBudgetEntryRepository;
    this.projectRepository = projectRepository;
    this.taskRepository = taskRepository;
    this.securityUtil = securityUtil;
    this.userUtils = userUtils;
    this.budgetUtil = budgetUtil;
    this.taskBudgetEntryService = taskBudgetEntryService;
  }

  private void addEntry(BigDecimal amount, String reason, BudgetEntryType entryType, Project project) {
    projectBudgetEntryRepository.save(
        new ProjectBudgetEntry(
            amount,
            reason,
            entryType,
            securityUtil.getLoggedInUser(),
            project));
  }

  private boolean isInsufficientFund(Project project, BigDecimal amount) {
    var availableAmount = budgetUtil.calculateBudgetEntryByProject(project, BudgetEntryType.Addition)
        .subtract(budgetUtil.calculateBudgetEntryByProject(project, BudgetEntryType.Deduction))
        .subtract(budgetUtil.calculateBudgetEntryByProject(project, BudgetEntryType.RETURN_TO_ORIGIN));

    return availableAmount.compareTo(amount) < 0;
  }

  public Map<String, String> addBudget(ProjectBudgetEntryRequest.Entry request) {
    var project = projectRepository.findByIdAndIsDeleted(request.projectId(), false)
        .orElseThrow(() -> new EntityNotFoundException("Project not found"));

    if (project.isComplete()) {
      throw new IllegalStateException("Cannot assign a budget entry to a completed project");
    }

    if (budgetUtil.calculateAvailableFund().compareTo(request.amount()) < 0) {
      throw new IllegalStateException("Requested amount is more than available amount");
    }

    addEntry(
        request.amount(),
        request.reason(),
        BudgetEntryType.Addition,
        project);

    return Map.of("message", "Budget added to project");
  }

  public Map<String, String> deductBudget(ProjectBudgetEntryRequest.Entry request) {
    var project = projectRepository.findByIdAndIsDeleted(request.projectId(), false)
        .orElseThrow(() -> new EntityNotFoundException("Project not found"));

    if (isInsufficientFund(project, request.amount())) {
      throw new IllegalStateException("Requested amount is more than available amount");
    }

    addEntry(
        request.amount(),
        request.reason(),
        BudgetEntryType.Deduction,
        project);

    return Map.of("message", "Budget deducted from project");
  }

  @Transactional
  public Map<String, String> assignToTask(ProjectBudgetEntryRequest.AssignToTask request) {
    var project = projectRepository.findByIdAndIsDeleted(request.projectId(), false)
        .orElseThrow(() -> new EntityNotFoundException("Project not found"));

    var task = taskRepository.findByIdAndIsDeleted(request.taskId(), false)
        .orElseThrow(() -> new EntityNotFoundException("Task not found"));

    if (isInsufficientFund(project, request.amount())) {
      throw new IllegalStateException("Requested amount is more than available amount");
    }

    addEntry(
        request.amount(),
        request.reason(),
        BudgetEntryType.Deduction,
        project);

    taskBudgetEntryService.addEntry(
        request.amount(),
        "Assigned from project",
        BudgetEntryType.Addition,
        task);

    return Map.of("message", "Budget assigned to task");
  }

  public Map<String, String> returnToFund(ProjectBudgetEntryRequest.Entry request) {
    var project = projectRepository.findByIdAndIsDeleted(request.projectId(), false)
        .orElseThrow(() -> new EntityNotFoundException("Project not found"));

    if (isInsufficientFund(project, request.amount())) {
      throw new IllegalStateException("Requested amount is more than available amount");
    }

    addEntry(
        request.amount(),
        request.reason(),
        BudgetEntryType.RETURN_TO_ORIGIN,
        project);

    return Map.of("message", "Budget returned");
  }

  public Map<String, String> zeroOutCompletedProject(UUID projectId) {
    var project = projectRepository.findByIdAndIsDeleted(projectId, false)
        .orElseThrow(() -> new EntityNotFoundException("Project not found"));

    if (!project.isComplete()) {
      throw new IllegalStateException("Project not complete");
    }

    var availableAmount = budgetUtil.calculateBudgetEntryByProject(project, BudgetEntryType.Addition)
        .subtract(budgetUtil.calculateBudgetEntryByProject(project, BudgetEntryType.Deduction))
        .subtract(budgetUtil.calculateBudgetEntryByProject(project, BudgetEntryType.RETURN_TO_ORIGIN));

    addEntry(
        availableAmount,
        "Project completion",
        BudgetEntryType.RETURN_TO_ORIGIN,
        project);

    return Map.of("message", "Budget returned");
  }

  public Map<String, String> deleteEntry(UUID entryId) {
    var entry = projectBudgetEntryRepository.findByIdAndIsDeleted(entryId, false)
        .orElseThrow(() -> new EntityNotFoundException("Project budget entry not found"));

    if (entry.getProject().isComplete()) {
      throw new IllegalStateException("Cannot delete entry from a completed project");
    }

    entry.setDeleted(true);
    entry.setDeletedDate(LocalDateTime.now());
    entry.setDeletedBy(securityUtil.getLoggedInUser());
    projectBudgetEntryRepository.save(entry);

    return Map.of("message", "Project budget entry deleted.");
  }

  public ProjectBudgetEntryResponse.Entries getBudgetEntries(UUID projectId, Pageable pageable) {
    var project = projectRepository.findByIdAndIsDeleted(projectId, false)
        .orElseThrow(() -> new EntityNotFoundException("Project not found"));

    var entries = projectBudgetEntryRepository
        .findAllByProjectAndIsDeleted(project, false, pageable)
        .map(e -> new ProjectBudgetEntryResponse.Entry(
            e.getId(),
            e.getAmount(),
            e.getReason(),
            e.getEntryType().toString(),
            e.getCreatedDate(),
            userUtils.getUserIdAndUsernameMapped(e.getCreatedBy())));

    return new ProjectBudgetEntryResponse.Entries(
        entries.getContent(),
        entries.getTotalElements(),
        entries.getTotalPages());
  }

  public BigDecimal getAvailableProjectBudget(UUID projectId) {
    var project = projectRepository.findByIdAndIsDeleted(projectId, false)
        .orElseThrow(() -> new EntityNotFoundException("Project not found"));

    return budgetUtil.calculateAvailableProjectFund(project);
  }
}
