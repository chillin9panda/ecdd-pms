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

import dev.chillin9panda.ecdd_pms.request.EmploymentTypeRequest;
import dev.chillin9panda.ecdd_pms.response.EmploymentTypeResponse;
import dev.chillin9panda.ecdd_pms.service.EmploymentTypeService;

/**
 * EmploymentTypeController
 */
@RestController
@RequestMapping("/api/EmploymentType")
public class EmploymentTypeController {
  private final EmploymentTypeService employmentTypeService;

  public EmploymentTypeController(
      EmploymentTypeService employmentTypeService) {
    this.employmentTypeService = employmentTypeService;
  }

  @PostMapping("/create")
  public Map<String, String> create(@RequestBody EmploymentTypeRequest.Create request) {
    return employmentTypeService.create(request);
  }

  @DeleteMapping("/delete/{employmentTypeId}")
  public Map<String, String> removeEmploymentType(@PathVariable UUID employmentTypeId) {
    return employmentTypeService.removeEmploymentType(employmentTypeId);
  }

  @GetMapping("/EmploymentTypes")
  public EmploymentTypeResponse.EmploymentTypes getEmploymentTypes(
      @PageableDefault(page = 0, size = 25, sort = "createdDate") Pageable pageable) {
    return employmentTypeService.getEmploymentTypes(pageable);
  }
}
