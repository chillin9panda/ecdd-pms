package dev.chillin9panda.ecdd_pms.controller;

import java.util.Map;
import java.util.UUID;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import dev.chillin9panda.ecdd_pms.response.RoleResponse;
import dev.chillin9panda.ecdd_pms.service.RoleService;

/**
 * RoleController
 */
@RestController
@RequestMapping("/api/role")
public class RoleController {
  private final RoleService roleService;

  public RoleController(RoleService roleService) {
    this.roleService = roleService;
  }

  @DeleteMapping("/delete/{roleId}")
  public Map<String, String> deleteRole(@PathVariable UUID roleId) {
    return roleService.removeRole(roleId);
  }

  @GetMapping("/non-assigned/{userId}")
  public RoleResponse.Roles getUnAssignedRoles(@PathVariable UUID userId) {
    return roleService.getUnAssignedRoles(userId);
  }

  @GetMapping("/roles")
  public RoleResponse.Roles getRoles() {
    return roleService.getRoles();
  }
}
