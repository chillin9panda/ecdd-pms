package dev.chillin9panda.ecdd_pms.controller;

import java.math.BigDecimal;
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

import dev.chillin9panda.ecdd_pms.request.ProjectBudgetEntryRequest;
import dev.chillin9panda.ecdd_pms.response.ProjectBudgetEntryResponse;
import dev.chillin9panda.ecdd_pms.service.ProjectBudgetEntryService;
import jakarta.validation.Valid;

/**
 * ProjectBudgetEntryController
 */
@RestController
@RequestMapping("/api/ProjectBudgetEntry")
public class ProjectBudgetEntryController {
  private final ProjectBudgetEntryService projectBudgetEntryService;

  public ProjectBudgetEntryController(ProjectBudgetEntryService projectBudgetEntryService) {
    this.projectBudgetEntryService = projectBudgetEntryService;
  }

  @PostMapping("/create")
  public Map<String, String> addBudget(@Valid @RequestBody ProjectBudgetEntryRequest.Entry request) {
    return projectBudgetEntryService.addBudget(request);
  }

  @PostMapping("/deduct")
  public Map<String, String> deductBudget(@Valid @RequestBody ProjectBudgetEntryRequest.Entry request) {
    return projectBudgetEntryService.deductBudget(request);
  }

  @PostMapping("/return")
  public Map<String, String> returnToFund(@Valid @RequestBody ProjectBudgetEntryRequest.Entry request) {
    return projectBudgetEntryService.returnToFund(request);
  }

  @PostMapping("/zero/{projectId}")
  public Map<String, String> zeroOutCompletedProject(@PathVariable UUID projectId) {
    return projectBudgetEntryService.zeroOutCompletedProject(projectId);
  }

  @DeleteMapping("/delete/{entryId}")
  public Map<String, String> deleteEntry(@PathVariable UUID entryId) {
    return projectBudgetEntryService.deleteEntry(entryId);
  }

  @GetMapping("/entries/{projectId}")
  public ProjectBudgetEntryResponse.Entries getBudgetEntries(
      @PathVariable UUID projectId,
      @PageableDefault(page = 0, size = 25, sort = "createdDate") Pageable pageable) {
    return projectBudgetEntryService.getBudgetEntries(projectId, pageable);
  }

  @PostMapping("/assignToTask")
  public Map<String, String> assignToTask(@Valid @RequestBody ProjectBudgetEntryRequest.AssignToTask request) {
    return projectBudgetEntryService.assignToTask(request);
  }

  @GetMapping("/total/{projectId}")
  public BigDecimal getAvailableProjectBudget(@PathVariable UUID projectId) {
    return projectBudgetEntryService.getAvailableProjectBudget(projectId);
  }
}
