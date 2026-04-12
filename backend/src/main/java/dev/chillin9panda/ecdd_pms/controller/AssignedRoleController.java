package dev.chillin9panda.ecdd_pms.controller;

import java.util.Map;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import dev.chillin9panda.ecdd_pms.request.AssignedRoleRequest;
import dev.chillin9panda.ecdd_pms.response.AssignedRoleResponse;
import dev.chillin9panda.ecdd_pms.service.AssignedRoleService;

/**
 * AssignedRoleController
 */
@RestController
@RequestMapping("/api/AssignedRole")
public class AssignedRoleController {

  private final AssignedRoleService assignedRoleService;

  public AssignedRoleController(AssignedRoleService assignedRoleService) {
    this.assignedRoleService = assignedRoleService;
  }

  @PostMapping("/assign/{userId}")
  public Map<String, String> assignRole(
      @PathVariable UUID userId, @RequestBody AssignedRoleRequest.AssignRole request) {
    return assignedRoleService.assignRole(userId, request);
  }

  @PostMapping("/assign/multiple/{userId}")
  public Map<String, String> assignRoles(
      @PathVariable UUID userId, @RequestBody AssignedRoleRequest.AssignRoles request) {
    return assignedRoleService.assignRoles(userId, request);
  }

  @DeleteMapping("/revoke/{userId}")
  public Map<String, String> revokeRole(
      @PathVariable UUID userId, @RequestBody AssignedRoleRequest.RevokeRole request) {
    return assignedRoleService.revokeRole(userId, request);
  }

  @GetMapping("/roles/{userId}")
  public AssignedRoleResponse.AssignedRoles getAssignedRoles(
      @PathVariable UUID userId, Pageable pageable) {
    return assignedRoleService.getAssignedRoles(userId, pageable);
  }
}
