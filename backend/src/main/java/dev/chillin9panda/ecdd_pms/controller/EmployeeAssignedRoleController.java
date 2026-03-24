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

import dev.chillin9panda.ecdd_pms.request.EmployeeAssignedRoleRequest;
import dev.chillin9panda.ecdd_pms.response.EmployeeAssignedRoleResponse;
import dev.chillin9panda.ecdd_pms.service.EmployeeAssignedRoleService;

/**
 * EmployeeAssignedRoleController
 */
@RestController
@RequestMapping("/api/EmployeeAssignedRole")
public class EmployeeAssignedRoleController {

  private final EmployeeAssignedRoleService employeeAssignedRoleService;

  public EmployeeAssignedRoleController(
      EmployeeAssignedRoleService employeeAssignedRoleService) {
    this.employeeAssignedRoleService = employeeAssignedRoleService;
  }

  @PostMapping("/assign")
  public Map<String, String> assignRole(@RequestBody EmployeeAssignedRoleRequest.Assign request) {
    return employeeAssignedRoleService.assignRole(request);
  }

  @DeleteMapping("/revoke/{assignedRoleId}")
  public Map<String, String> revoke(@PathVariable UUID assignedRoleId) {
    return employeeAssignedRoleService.revokeRole(assignedRoleId);
  }

  @GetMapping("/GetAssignedRole/{employeeId}")
  public EmployeeAssignedRoleResponse.AssignedRoles getAssignedRoles(
      @PathVariable UUID employeeId,
      @PageableDefault(page = 0, size = 25, sort = "createdDate") Pageable pageable) {
    return employeeAssignedRoleService.getAssignedRoles(employeeId, pageable);
  }
}
