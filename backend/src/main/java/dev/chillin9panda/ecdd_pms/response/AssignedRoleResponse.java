package dev.chillin9panda.ecdd_pms.response;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * AssignedRoleResponse
 */
public class AssignedRoleResponse {
  public record AssignedRole(UUID id, List<Map<String, String>> user, List<Map<String, String>> role,
      List<Map<String, String>> assignedBy, LocalDateTime assignedDate) {
  }

  public record AssignedRoles(List<AssignedRole> assignedRoles, long totalElements, int totalPages) {
  }
}
