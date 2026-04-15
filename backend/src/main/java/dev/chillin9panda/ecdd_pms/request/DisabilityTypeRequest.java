package dev.chillin9panda.ecdd_pms.request;

import jakarta.validation.constraints.NotNull;

/**
 * DisabilityTypeRequest
 */
public class DisabilityTypeRequest {
  public record Create(
      @NotNull(message = "Name is requied") String name,
      String desctiption) {
  }

}
