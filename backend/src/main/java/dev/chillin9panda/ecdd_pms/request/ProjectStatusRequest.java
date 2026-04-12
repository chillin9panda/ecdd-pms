package dev.chillin9panda.ecdd_pms.request;

import jakarta.validation.constraints.NotNull;

/**
 * ProjectStatusRequest
 */
public class ProjectStatusRequest {
  public record Create(
      @NotNull(message = "Name is requied") String name, String description) {
  }
}
