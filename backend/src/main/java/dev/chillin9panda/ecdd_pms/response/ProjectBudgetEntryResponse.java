package dev.chillin9panda.ecdd_pms.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * ProjectBudgetEntryResponse
 */
public class ProjectBudgetEntryResponse {
  public record Entry(UUID id, BigDecimal amount, String reason, String entryType,
      LocalDateTime createdDate, List<Map<String, String>> createdBy) {
  }

  public record Entries(List<Entry> entries, long totalElements, int totalPages) {
  }

  public record Expenditure(String projectName, BigDecimal amount, LocalDateTime createdDate) {
  }
}
