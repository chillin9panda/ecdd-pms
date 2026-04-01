package dev.chillin9panda.ecdd_pms.request;

import java.util.UUID;

import jakarta.validation.constraints.NotNull;

/**
 * TeamMemberRequest
 */
public class TeamMemberRequest {
  public record Assign(
      @NotNull(message = "Team is required") UUID teamId,
      @NotNull(message = "Employee is required") UUID employeeId,
      boolean isLeader) {
  }

}
