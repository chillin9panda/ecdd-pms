package dev.chillin9panda.ecdd_pms.controller;

import java.util.Map;
import java.util.UUID;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import dev.chillin9panda.ecdd_pms.service.EmployeeRoleService;

/**
 * EmployeeRoleController
 */
@RestController
@RequestMapping("/api/EmployeeRole")
public class EmployeeRoleController {
  private final EmployeeRoleService employeeRoleService;

  public EmployeeRoleController(EmployeeRoleService employeeRoleService) {
    this.employeeRoleService = employeeRoleService;
  }

  @PostMapping("/create")
  public Map<String, String> createRole(@RequestParam String name) {
    return employeeRoleService.createRole(name);
  }

  @DeleteMapping("/delete/{roleId}")
  public Map<String, String> deleteRole(@PathVariable UUID roleId) {
    return employeeRoleService.removeRole(roleId);
  }
}
