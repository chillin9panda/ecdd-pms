package dev.chillin9panda.ecdd_pms.request;

import jakarta.validation.constraints.NotNull;

/**
 * TaskPriorityRequest
 */
public class TaskPriorityRequest {
  public record Create(
      @NotNull(message = "Name is required") String name,
      String description) {
  }
}
