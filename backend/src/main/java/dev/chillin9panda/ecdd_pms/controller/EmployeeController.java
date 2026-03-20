package dev.chillin9panda.ecdd_pms.controller;

import java.util.Map;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import dev.chillin9panda.ecdd_pms.request.EmployeeRequest;
import dev.chillin9panda.ecdd_pms.response.EmployeeResponse;
import dev.chillin9panda.ecdd_pms.service.EmployeeService;

/**
 * EmployeeController
 */
@RestController
@RequestMapping("/api/employee")
public class EmployeeController {
  private final EmployeeService employeeService;

  public EmployeeController(EmployeeService employeeService) {
    this.employeeService = employeeService;
  }

  @PostMapping("/create")
  public Map<String, String> create(EmployeeRequest.Create request) {
    return employeeService.create(request);
  }

  @DeleteMapping("/delete/{employeeId}")
  public Map<String, String> delete(@PathVariable UUID employeeId) {
    return employeeService.deleteEmployee(employeeId);
  }

  @GetMapping("/employees")
  public EmployeeResponse.Employees getEmployees(
      @PageableDefault(page = 0, size = 25, sort = "createdDate") Pageable pageable) {
    return employeeService.getEmployees(pageable);
  }

  @GetMapping("/{employeeId}")
  public EmployeeResponse.Detail getEmployeeById(UUID employeeId) {
    return employeeService.getEmployeeById(employeeId);
  }

  @PatchMapping("/ChangeEmploymentType/{employeeId}")
  public Map<String, String> changeEmploymentType(
      @PathVariable UUID employeeId,
      @RequestBody EmployeeRequest.ChangeEmploymentType request) {
    return employeeService.changeEmploymentType(employeeId, request);
  }

  @PatchMapping("/ChangeEmployeeStatus/{employeeId}")
  public Map<String, String> changeEmployeeStatus(
      @PathVariable UUID employeeId,
      @RequestBody EmployeeRequest.ChangeEmployeeStatus request) {
    return employeeService.changeEmployeeStatus(employeeId, request);
  }

  @PutMapping("/update")
  public Map<String, String> updateEmployee(@RequestBody EmployeeRequest.Update request) {
    return employeeService.updateEmployee(request);
  }
}
