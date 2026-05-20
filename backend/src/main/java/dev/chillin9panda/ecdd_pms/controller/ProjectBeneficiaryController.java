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

import dev.chillin9panda.ecdd_pms.request.ProjectBeneficiaryRequest;
import dev.chillin9panda.ecdd_pms.response.ProjectBeneficiaryResponse;
import dev.chillin9panda.ecdd_pms.service.ProjectBeneficiaryService;

/**
 * ProjectBeneficiaryController
 */
@RestController
@RequestMapping("/api/ProjectBeneficiary")
public class ProjectBeneficiaryController {
  private final ProjectBeneficiaryService projectBeneficiaryService;

  public ProjectBeneficiaryController(ProjectBeneficiaryService projectBeneficiaryService) {
    this.projectBeneficiaryService = projectBeneficiaryService;
  }

  @PostMapping("/assign")
  public Map<String, String> assignBeneficiaries(@RequestBody ProjectBeneficiaryRequest.Assign request) {
    return projectBeneficiaryService.assignBeneficiaries(request);
  }

  @DeleteMapping("/remove/{projectBeneficiaryId}")
  public Map<String, String> removeBeneficiary(@PathVariable UUID projectBeneficiaryId) {
    return projectBeneficiaryService.removeBeneficiary(projectBeneficiaryId);
  }

  @GetMapping("/get/{projectId}")
  public ProjectBeneficiaryResponse.ProjectBeneficiaries getProjectBeneficiaries(
      @PathVariable UUID projectId,
      @PageableDefault(page = 0, size = 25, sort = "assignedDate") Pageable pageable) {
    return projectBeneficiaryService.getProjectBeneficiaries(projectId, pageable);
  }

  @GetMapping("/get-unassigned/{projectId}")
  public ProjectBeneficiaryResponse.ProjectBeneficiariesMinimal getProjectUnassignedBeneficiaries(
      @PathVariable UUID projectId) {
    return projectBeneficiaryService.getProjectUnassignedBeneficiaries(projectId);
  }

  @GetMapping("/minimal/{projectId}")
  public ProjectBeneficiaryResponse.ProjectBeneficiariesMinimal getProjectBeneficiaries(@PathVariable UUID projectId) {
    return projectBeneficiaryService.getProjectBeneficiaries(projectId);
  }
}
