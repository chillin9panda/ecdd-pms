package dev.chillin9panda.ecdd_pms.request;

import java.util.List;
import java.util.UUID;

/**
 * AssignedRoleRequest
 */
public class AssignedRoleRequest {
  public record AssignRole(UUID roleId) {
  }

  public record AssignRoles(List<UUID> roleIds) {
  }

  public record RevokeRole(UUID roleId, UUID userId) {
  }
}
