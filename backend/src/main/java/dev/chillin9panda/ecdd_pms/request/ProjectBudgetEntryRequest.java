package dev.chillin9panda.ecdd_pms.request;

import java.math.BigDecimal;
import java.util.UUID;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

/**
 * ProjectBudgetEntryRequest
 */
public class ProjectBudgetEntryRequest {
  public record Entry(
      @NotNull(message = "Amount is required") @PositiveOrZero(message = "Amount can't be negative") BigDecimal amount,
      @NotBlank(message = "Reason is required") String reason,
      @NotNull(message = "Project is required") UUID projectId) {
  }

  public record AssignToTask(
      @NotNull(message = "Amount is required") @PositiveOrZero(message = "Amount can't be negative") BigDecimal amount,
      @NotBlank(message = "Reason is required") String reason,
      @NotNull(message = "Project is required") UUID projectId,
      @NotNull(message = "Task is required") UUID taskId) {
  }
}
