package dev.chillin9panda.ecdd_pms.request;

import java.util.UUID;

import jakarta.validation.constraints.NotNull;

/**
 * FundSourceRequest
 */
public class FundSourceRequest {
  public record Create(
      @NotNull(message = "Name is required") String name,
      @NotNull(message = "Description is required") String description,
      String phoneNumber,
      String email) {
  }

  public record Update(
      @NotNull(message = "Id is required") UUID id,
      @NotNull(message = "Name is required") String name,
      @NotNull(message = "Description is required") String description,
      String phoneNumber,
      String email) {
  }
}
