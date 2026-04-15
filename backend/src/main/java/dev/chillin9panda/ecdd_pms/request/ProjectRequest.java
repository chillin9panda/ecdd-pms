package dev.chillin9panda.ecdd_pms.request;

import java.time.LocalDateTime;
import java.util.UUID;

import jakarta.validation.constraints.NotNull;

/**
 * ProjectRequest
 */
public class ProjectRequest {
  public record Create(
      @NotNull(message = "Name is required") String name,
      @NotNull(message = "Description is required") String description,
      @NotNull(message = "Scope is required") String scope,
      LocalDateTime startDate,
      LocalDateTime deadline,
      @NotNull(message = "Priority is required") String projectPriority,
      @NotNull(message = "Status is required") UUID projectStatusId) {
  }

  public record UpdateStatus(
      @NotNull(message = "project is required") UUID projectId,
      @NotNull(message = "reason is required") String reason,
      @NotNull(message = "new status is required") UUID newStatusId) {
  }

  public record UpdatePriority(
      @NotNull(message = "project is required") UUID projectId,
      @NotNull(message = "reason is required") String reason,
      @NotNull(message = "new priority is required") String newPriority) {
  }

  public record UpdateTime(
      @NotNull(message = "project is required") UUID projectId,
      @NotNull(message = "reason is required") String reason,
      @NotNull(message = "new time is required") LocalDateTime newTime) {
  }

}
