package dev.chillin9panda.ecdd_pms.request;

import java.time.LocalDateTime;
import java.util.UUID;

import jakarta.validation.constraints.NotNull;

/**
 * TaskRequest
 */
public class TaskRequest {
  public record Create(
      @NotNull(message = "Project is required") UUID projectId,
      UUID taskStatusId,
      UUID taskPriorityId,
      @NotNull(message = "Name is required") String name,
      @NotNull(message = "Description is required") String description,
      @NotNull(message = "Scope is required") String scope,
      String priority,
      LocalDateTime deadline,
      LocalDateTime startDate) {
  }

  public record UpdateStatus(
      @NotNull(message = "task is required") UUID taskId,
      @NotNull(message = "reason is required") String reason,
      @NotNull(message = "new status is required") UUID newStatusId) {
  }

  public record UpdatePriority(
      @NotNull(message = "task is required") UUID taskId,
      @NotNull(message = "reason is required") String reason,
      @NotNull(message = "new priority is required") UUID newPriorityId) {
  }

  public record UpdateTime(
      @NotNull(message = "task is required") UUID taskId,
      @NotNull(message = "reason is required") String reason,
      @NotNull(message = "new time is required") LocalDateTime newTime) {
  }

}
