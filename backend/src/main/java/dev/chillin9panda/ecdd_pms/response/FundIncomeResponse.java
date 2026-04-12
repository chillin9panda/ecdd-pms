package dev.chillin9panda.ecdd_pms.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * FundIncomeResponse
 */
public class FundIncomeResponse {
  public record Detail(UUID id, List<Map<String, String>> fundSource, BigDecimal amount,
      String currencyCode, String remark, LocalDateTime recievedDate, boolean isRefunded,
      List<Map<String, String>> refundProcessedBy, LocalDateTime refundDate,
      LocalDateTime createdDate, List<Map<String, String>> createdBy) {

  }

  public record FundIncome(UUID id, String fundSourceName, BigDecimal amount, String currencyCode,
      String remark, LocalDateTime recievedDate) {
  }

  public record FundIncomes(List<FundIncome> fundIncomes, long totalElements, int totalPages) {
  }
}
