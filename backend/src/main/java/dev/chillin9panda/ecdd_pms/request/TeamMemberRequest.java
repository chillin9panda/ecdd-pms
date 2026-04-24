package dev.chillin9panda.ecdd_pms.request;

import java.util.List;
import java.util.UUID;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

/**
 * TeamMemberRequest
 */
public class TeamMemberRequest {
  public record Assign(
      @NotNull(message = "Team is required") UUID teamId,
      @NotEmpty(message = "Employee is required") List<UUID> employeeIds) {
  }

  public record AssignLeaders(List<UUID> teamMemberIds) {
  }

}
