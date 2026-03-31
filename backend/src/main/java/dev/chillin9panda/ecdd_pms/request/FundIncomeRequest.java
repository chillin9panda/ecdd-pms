package dev.chillin9panda.ecdd_pms.request;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

import jakarta.validation.constraints.NotNull;

/**
 * FundIncomeRequest
 */
public class FundIncomeRequest {
  public record Create(
      @NotNull(message = "Fund source is required") UUID fundSourceId,
      @NotNull(message = "Amount is required") BigDecimal amount,
      @NotNull(message = "Currency is required") UUID currencyId,
      String remark,
      @NotNull(message = "Recive date is required") LocalDateTime recievedDate) {
  }
}
