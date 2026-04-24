package dev.chillin9panda.ecdd_pms.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

/**
 * TeamRequest
 */
public class TeamRequest {
  public record Create(@NotBlank(message = "name is required") @NotNull(message = "name is required") String name) {
  }
}
