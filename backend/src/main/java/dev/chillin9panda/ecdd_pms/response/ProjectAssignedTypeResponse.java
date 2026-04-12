package dev.chillin9panda.ecdd_pms.response;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * ProjectAssignedTypeResponse
 */
public class ProjectAssignedTypeResponse {
  public record AssignedType(UUID id, List<Map<String, String>> projectType, LocalDateTime assignedDate,
      List<Map<String, String>> assignedBy) {
  }

  public record AssignedTypes(List<AssignedType> assignedTypes, long totalElements, int totalPages) {
  }
}
