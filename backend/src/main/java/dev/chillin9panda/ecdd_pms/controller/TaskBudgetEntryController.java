package dev.chillin9panda.ecdd_pms.controller;

import java.util.Map;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import dev.chillin9panda.ecdd_pms.request.TaskBudgetEntryRequest;
import dev.chillin9panda.ecdd_pms.response.TaskBudgetEntryResponse;
import dev.chillin9panda.ecdd_pms.service.TaskBudgetEntryService;
import jakarta.validation.Valid;

/**
 * TaskBudgetEntryController
 */
@RestController
@RequestMapping("/api/TaskBudgetEntry")
public class TaskBudgetEntryController {
  private final TaskBudgetEntryService taskBudgetEntryService;

  public TaskBudgetEntryController(TaskBudgetEntryService taskBudgetEntryService) {
    this.taskBudgetEntryService = taskBudgetEntryService;
  }

  @PostMapping("/create")
  public Map<String, String> addBudget(@Valid @RequestBody TaskBudgetEntryRequest.Entry request) {
    return taskBudgetEntryService.addBudget(request);
  }

  @PostMapping("/deduct")
  public Map<String, String> deductBudget(@Valid @RequestBody TaskBudgetEntryRequest.Entry request) {
    return taskBudgetEntryService.deductBudget(request);
  }

  @PostMapping("/return")
  public Map<String, String> returnToFund(@Valid @RequestBody TaskBudgetEntryRequest.Entry request) {
    return taskBudgetEntryService.returnToFund(request);
  }

  @PostMapping("/zero/{taskId}")
  public Map<String, String> zeroOutCompletedTask(@PathVariable UUID taskId) {
    return taskBudgetEntryService.zeroOutCompletedTask(taskId);
  }

  @DeleteMapping("/delete/{entryId}")
  public Map<String, String> deleteEntry(@PathVariable UUID entryId) {
    return taskBudgetEntryService.deleteEntry(entryId);
  }

  @GetMapping("/entries/{taskId}")
  public TaskBudgetEntryResponse.Entries getBudgetEntries(
      @PathVariable UUID taskId,
      @PageableDefault(page = 0, size = 25, sort = "createdDate") Pageable pageable) {
    return taskBudgetEntryService.getBudgetEntries(taskId, pageable);
  }

}
