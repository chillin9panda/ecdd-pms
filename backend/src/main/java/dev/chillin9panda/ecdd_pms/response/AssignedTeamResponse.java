package dev.chillin9panda.ecdd_pms.response;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * AssignedTeamResponse
 */
public class AssignedTeamResponse {
  public record AssignedTeam(UUID id, List<Map<String, String>> team, boolean isRemoved,
      LocalDateTime removedDate, LocalDateTime assignedDate, List<Map<String, String>> assignedBy) {
  }

  public record AssignedTeams(List<AssignedTeam> assignedTeams, long totalElements, int totalPages) {
  }

  public record UnassignedTeamMinimal(UUID teamId, String teamName) {
  }

  public record UnassignedTeamsMinimal(List<UnassignedTeamMinimal> assignedTeams) {
  }

  public record ActiveProject(UUID projectId, String projectName, LocalDateTime deadline) {
  }

  public record ActiveProjects(List<ActiveProject> projects, long totalElements, int totalPages) {
  }

  public record ActiveTask(UUID taskId, String taskName, String taskPriority, LocalDateTime deadline) {
  }

  public record ActiveTasks(List<ActiveTask> tasks, long totalElements, int totalPages) {
  }

}
