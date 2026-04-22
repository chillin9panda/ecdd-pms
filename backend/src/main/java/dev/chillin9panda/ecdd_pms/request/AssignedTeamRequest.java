package dev.chillin9panda.ecdd_pms.request;

import java.util.UUID;

/**
 * AssignedTeamRequest
 */
public class AssignedTeamRequest {
  public record AssignTeam(UUID projectId, UUID teamId) {
  }
}
