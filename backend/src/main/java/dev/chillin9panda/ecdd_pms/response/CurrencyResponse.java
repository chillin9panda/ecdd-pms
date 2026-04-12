package dev.chillin9panda.ecdd_pms.response;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * CurrencyResponse
 */
public class CurrencyResponse {
  public record Currency(String name, String code, String country, String symbol, boolean isActive,
      List<Map<String, String>> createdBy, LocalDateTime createdDate) {
  }

  public record Currencies(List<Currency> currencies, long totalElements, int totalPages) {
  }

  public record CurrencyMinimal(String name, String code, String symbol) {
  }

  public record CurrenciesMinimal(List<CurrencyMinimal> currenciesMinimal) {
  }
}
