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

import dev.chillin9panda.ecdd_pms.request.EmployeeStatusRequest;
import dev.chillin9panda.ecdd_pms.response.EmployeeStatusResponse;
import dev.chillin9panda.ecdd_pms.service.EmployeeStatusService;

/**
 * EmployeeStatusController
 */
@RestController
@RequestMapping("/api/EmployeeStatus")
public class EmployeeStatusController {
  private final EmployeeStatusService employeeStatusService;

  public EmployeeStatusController(
      EmployeeStatusService employeeStatusService) {
    this.employeeStatusService = employeeStatusService;
  }

  @PostMapping("/create")
  public Map<String, String> create(@RequestBody EmployeeStatusRequest.Create request) {
    return employeeStatusService.create(request);
  }

  @DeleteMapping("/delete/{employeeStatusId}")
  public Map<String, String> deleteStatus(@PathVariable UUID employeeStatusId) {
    return employeeStatusService.deleteStatus(employeeStatusId);
  }

  @GetMapping("/statuses")
  public EmployeeStatusResponse.EmployeeStatuses getEmployeeStatuses(
      @PageableDefault(page = 0, size = 25, sort = "createdDate") Pageable pageable) {
    return employeeStatusService.getEmployeeStatuses(pageable);
  }
}
