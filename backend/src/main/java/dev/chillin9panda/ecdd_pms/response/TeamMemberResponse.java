package dev.chillin9panda.ecdd_pms.response;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * TeamMemberResponse
 */
public class TeamMemberResponse {
  public record TeamMember(UUID id, List<Map<String, String>> employee, List<Map<String, String>> team,
      boolean isLeader, LocalDateTime joinedDate, LocalDateTime removedDate) {
  }

  public record TeamMembers(List<TeamMember> teamMembers, long totalElements, int totalPages) {
  }

  public record NonLeader(UUID id, String name) {
  }

  public record Members(UUID id, String name) {
  }

  public record NonMembers(UUID employeeId, String name) {
  }
}
