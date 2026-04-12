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

import dev.chillin9panda.ecdd_pms.request.TaskBeneficiaryRequest;
import dev.chillin9panda.ecdd_pms.response.TaskBeneficiaryResponse;
import dev.chillin9panda.ecdd_pms.service.TaskBeneficiaryService;
import jakarta.validation.Valid;

/**
 * TaskBeneficiaryController
 */
@RestController
@RequestMapping("/api/TaskBeneficiary")
public class TaskBeneficiaryController {
  private final TaskBeneficiaryService taskBeneficiaryService;

  public TaskBeneficiaryController(TaskBeneficiaryService taskBeneficiaryService) {
    this.taskBeneficiaryService = taskBeneficiaryService;
  }

  @PostMapping("/assign")
  public Map<String, String> assignBeneficiaries(@Valid @RequestBody TaskBeneficiaryRequest.Assign request) {
    return taskBeneficiaryService.assignBeneficiaries(request);
  }

  @DeleteMapping("/remove/{taskBeneficiaryId}")
  public Map<String, String> removeBeneficiary(@PathVariable UUID taskBeneficiaryId) {
    return taskBeneficiaryService.removeBeneficiary(taskBeneficiaryId);
  }

  @GetMapping("/get/{taskId}")
  public TaskBeneficiaryResponse.TaskBeneficiaries getTaskBeneficiaries(
      @PathVariable UUID taskId,
      @PageableDefault(page = 0, size = 25, sort = "createdDate") Pageable pageable) {
    return taskBeneficiaryService.getTaskBeneficiaries(taskId, pageable);
  }
}
