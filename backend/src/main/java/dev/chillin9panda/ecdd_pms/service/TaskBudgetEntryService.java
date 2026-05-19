package dev.chillin9panda.ecdd_pms.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import dev.chillin9panda.ecdd_pms.enums.BudgetEntryType;
import dev.chillin9panda.ecdd_pms.model.Project;
import dev.chillin9panda.ecdd_pms.model.Task;
import dev.chillin9panda.ecdd_pms.model.TaskBudgetEntry;
import dev.chillin9panda.ecdd_pms.repository.TaskBudgetEntryRepository;
import dev.chillin9panda.ecdd_pms.repository.TaskRepository;
import dev.chillin9panda.ecdd_pms.request.TaskBudgetEntryRequest;
import dev.chillin9panda.ecdd_pms.response.TaskBudgetEntryResponse;
import dev.chillin9panda.ecdd_pms.util.BudgetUtil;
import dev.chillin9panda.ecdd_pms.util.SecurityUtil;
import dev.chillin9panda.ecdd_pms.util.UserUtils;
import jakarta.persistence.EntityNotFoundException;

/**
 * TaskBudgetEntryService
 */
@Service
public class TaskBudgetEntryService {
  private final TaskBudgetEntryRepository taskBudgetEntryRepository;
  private final SecurityUtil securityUtil;
  private final BudgetUtil budgetUtil;
  private final TaskRepository taskRepository;
  private final UserUtils userUtils;

  public TaskBudgetEntryService(
      SecurityUtil securityUtil,
      TaskBudgetEntryRepository taskBudgetEntryRepository,
      BudgetUtil budgetUtil,
      TaskRepository taskRepository,
      UserUtils userUtils) {
    this.taskBudgetEntryRepository = taskBudgetEntryRepository;
    this.securityUtil = securityUtil;
    this.budgetUtil = budgetUtil;
    this.taskRepository = taskRepository;
    this.userUtils = userUtils;
  }

  protected void addEntry(BigDecimal amount, String reason, BudgetEntryType entryType, Task task) {
    taskBudgetEntryRepository.save(
        new TaskBudgetEntry(
            task,
            amount,
            reason,
            entryType,
            securityUtil.getLoggedInUser()));
  }

  private boolean hasInsufficientProjectFund(Project project, BigDecimal amount) {
    return budgetUtil
        .calculateAvailableProjectFund(project)
        .compareTo(amount) < 0;
  }

  private boolean hasInsufficientTaskFund(Task task, BigDecimal amount) {
    return budgetUtil
        .calculateAvailableTaskFund(task)
        .compareTo(amount) < 0;
  }

  public Map<String, String> addBudget(TaskBudgetEntryRequest.Entry request) {
    var task = taskRepository.findByIdAndIsDeleted(request.taskId(), false)
        .orElseThrow(() -> new EntityNotFoundException("TAsk not found"));

    if (task.isComplete()) {
      throw new IllegalStateException("Cannot assign a budget entry to a completed task");
    }

    if (hasInsufficientProjectFund(task.getProject(), request.amount())) {
      throw new IllegalStateException("Requested amount is more than available amount");
    }

    addEntry(
        request.amount(),
        request.reason(),
        BudgetEntryType.Addition,
        task);

    return Map.of("message", "Budget added to task");
  }

  public Map<String, String> deductBudget(TaskBudgetEntryRequest.Entry request) {
    var task = taskRepository.findByIdAndIsDeleted(request.taskId(), false)
        .orElseThrow(() -> new EntityNotFoundException("Task not found"));

    if (hasInsufficientTaskFund(task, request.amount())) {
      throw new IllegalStateException("Requested amount is more than available amount");
    }

    addEntry(
        request.amount(),
        request.reason(),
        BudgetEntryType.Deduction,
        task);

    return Map.of("message", "Budget deducted from project");
  }

  public Map<String, String> returnToFund(TaskBudgetEntryRequest.Entry request) {
    var task = taskRepository.findByIdAndIsDeleted(request.taskId(), false)
        .orElseThrow(() -> new EntityNotFoundException("Task not found"));

    if (hasInsufficientTaskFund(task, request.amount())) {
      throw new IllegalStateException("Requested amount is more than available amount");
    }

    addEntry(
        request.amount(),
        request.reason(),
        BudgetEntryType.RETURN_TO_ORIGIN,
        task);

    return Map.of("message", "Budget returned");
  }

  public Map<String, String> zeroOutCompletedTask(UUID taskId) {
    var task = taskRepository.findByIdAndIsDeleted(taskId, false)
        .orElseThrow(() -> new EntityNotFoundException("Task not found"));

    if (!task.isComplete()) {
      throw new IllegalStateException("task not completed");
    }

    var availableAmount = budgetUtil.calculateAvailableTaskFund(task);

    addEntry(
        availableAmount,
        "Project completion",
        BudgetEntryType.RETURN_TO_ORIGIN,
        task);

    return Map.of("message", "Budget returned");
  }

  public Map<String, String> deleteEntry(UUID entryId) {
    var entry = taskBudgetEntryRepository.findByIdAndIsDeleted(entryId, false)
        .orElseThrow(() -> new EntityNotFoundException("Project budget entry not found"));

    if (entry.getTask().isComplete()) {
      throw new IllegalStateException("Cannot delete entry from a completed project");
    }

    entry.setDeleted(true);
    entry.setDeletedDate(LocalDateTime.now());
    entry.setDeletedBy(securityUtil.getLoggedInUser());
    taskBudgetEntryRepository.save(entry);

    return Map.of("message", "Task budget entry deleted.");
  }

  public TaskBudgetEntryResponse.Entries getBudgetEntries(UUID taskId, Pageable pageable) {
    var task = taskRepository.findByIdAndIsDeleted(taskId, false)
        .orElseThrow(() -> new EntityNotFoundException("Task not found"));

    var entries = taskBudgetEntryRepository
        .findAllByTaskAndIsDeleted(task, false, pageable)
        .map(e -> new TaskBudgetEntryResponse.Entry(
            e.getId(),
            e.getAmount(),
            e.getReason(),
            e.getEntryType().toString(),
            e.getCreatedDate(),
            userUtils.getUserIdAndUsernameMapped(e.getCreatedBy())));

    return new TaskBudgetEntryResponse.Entries(
        entries.getContent(),
        entries.getTotalElements(),
        entries.getTotalPages());
  }
}
