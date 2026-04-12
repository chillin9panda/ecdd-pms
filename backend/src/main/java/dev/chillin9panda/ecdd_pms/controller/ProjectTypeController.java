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

import dev.chillin9panda.ecdd_pms.request.ProjectTypeRequest;
import dev.chillin9panda.ecdd_pms.response.ProjectTypeResponse;
import dev.chillin9panda.ecdd_pms.service.ProjectTypeService;

/**
 * ProjectTypeController
 */
@RestController
@RequestMapping("/api/ProjectType")
public class ProjectTypeController {
  private final ProjectTypeService projectTypeService;

  public ProjectTypeController(ProjectTypeService projectTypeService) {
    this.projectTypeService = projectTypeService;
  }

  @PostMapping("/create")
  public Map<String, String> createType(@RequestBody ProjectTypeRequest.Create request) {
    return projectTypeService.createType(request);
  }

  @DeleteMapping("/delete/{projectTypeId}")
  public Map<String, String> deleteType(@PathVariable UUID projectTypeId) {
    return projectTypeService.deleteType(projectTypeId);
  }

  @GetMapping("/types")
  public ProjectTypeResponse.ProjectTypes getTypes(
      @PageableDefault(page = 0, size = 25, sort = "createdDate") Pageable pageable) {
    return projectTypeService.getTypes(pageable);
  }

  @GetMapping("/minimal")
  public ProjectTypeResponse.ProjectTypesMinimal getTypesMinimal() {
    return projectTypeService.getTypesMinimal();
  }
}
