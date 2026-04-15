package dev.chillin9panda.ecdd_pms.request;

import java.util.List;
import java.util.UUID;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

/**
 * TaskBeneficiaryRequest
 */
public class TaskBeneficiaryRequest {
  public record Assign(
      @NotEmpty(message = "At least one beneficairy is required") List<UUID> beneficiaryIds,
      @NotNull(message = "Task is required") UUID taskId) {
  }
}
