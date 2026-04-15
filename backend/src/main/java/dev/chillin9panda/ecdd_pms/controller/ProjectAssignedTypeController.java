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

import dev.chillin9panda.ecdd_pms.request.ProjectAssignedTypeRequest;
import dev.chillin9panda.ecdd_pms.response.ProjectAssignedTypeResponse;
import dev.chillin9panda.ecdd_pms.service.ProjectAssignedTypeService;

/**
 * ProjectAssignedTypeController
 */
@RestController
@RequestMapping("/api/ProjectAssignedType")
public class ProjectAssignedTypeController {
  private final ProjectAssignedTypeService projectAssignedTypeService;

  public ProjectAssignedTypeController(ProjectAssignedTypeService projectAssignedTypeService) {
    this.projectAssignedTypeService = projectAssignedTypeService;
  }

  @PostMapping("/assign")
  public Map<String, String> assignType(@RequestBody ProjectAssignedTypeRequest.Assign request) {
    return projectAssignedTypeService.assignType(request);
  }

  @DeleteMapping("/remove/{projectAssignedTypeId}")
  public Map<String, String> removeType(@PathVariable UUID projectAssignedTypeId) {
    return projectAssignedTypeService.removeType(projectAssignedTypeId);
  }

  @GetMapping("/assigned-types/{projectId}")
  public ProjectAssignedTypeResponse.AssignedTypes getAssignedTypes(
      @PathVariable UUID projectId,
      @PageableDefault(page = 0, size = 25, sort = "createdDate") Pageable pageable) {
    return projectAssignedTypeService.getAssignedTypes(projectId, pageable);
  }
}
