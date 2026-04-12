package dev.chillin9panda.ecdd_pms.request;

import java.util.UUID;

/**
 * ProjectAssignedTeamRequest
 */
public class ProjectAssignedTeamRequest {
  public record AssignTeam(UUID projectId, UUID teamId) {
  }
}
