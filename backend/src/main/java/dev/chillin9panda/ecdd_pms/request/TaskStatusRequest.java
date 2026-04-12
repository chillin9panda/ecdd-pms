package dev.chillin9panda.ecdd_pms.request;

import jakarta.validation.constraints.NotNull;

/**
 * TaskStatusRequest
 */
public class TaskStatusRequest {
  public record Create(
      @NotNull(message = "Name is required") String name,
      String description) {
  }
}
