package dev.chillin9panda.ecdd_pms.request;

import java.util.UUID;

import jakarta.validation.constraints.NotNull;

/**
 * CurrencyRequest
 */
public class CurrencyRequest {
  public record Create(
      @NotNull(message = "name is required") String name,
      @NotNull(message = "code is required") String code,
      @NotNull(message = "country is required") String country,
      String symbol) {
  }

  public record Update(
      @NotNull(message = "id is required") UUID id,
      @NotNull(message = "name is required") String name,
      @NotNull(message = "code is required") String code,
      @NotNull(message = "country is required") String country,
      String symbol) {
  }
}
