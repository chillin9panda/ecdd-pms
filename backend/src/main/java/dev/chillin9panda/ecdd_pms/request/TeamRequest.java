package dev.chillin9panda.ecdd_pms.request;

import jakarta.validation.constraints.NotNull;

/**
 * TeamRequest
 */
public class TeamRequest {
  public record Create(@NotNull String name) {
  }
}
