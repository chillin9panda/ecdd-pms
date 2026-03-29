package dev.chillin9panda.ecdd_pms.request;

import jakarta.validation.constraints.NotNull;

/**
 * BeneficiaryTypeRequest
 */
public class BeneficiaryTypeRequest {
  public record Create(
      @NotNull(message = "Name is required") String name,
      @NotNull(message = "category is required") String category,
      @NotNull(message = "description is required") String description) {
  }
}
