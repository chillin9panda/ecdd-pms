package dev.chillin9panda.ecdd_pms.response;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * ProjectAssignedTeamResponse
 */
public class ProjectAssignedTeamResponse {
  public record AssignedTeam(UUID id, List<Map<String, String>> team, boolean isRemoved,
      LocalDateTime removedDate, LocalDateTime assignedDate, List<Map<String, String>> assignedBy) {
  }

  public record AssignedTeams(List<AssignedTeam> assignedTeams, long totalElements, int totalPages) {
  }
}
