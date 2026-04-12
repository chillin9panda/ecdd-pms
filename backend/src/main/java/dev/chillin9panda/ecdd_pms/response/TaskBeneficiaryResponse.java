package dev.chillin9panda.ecdd_pms.response;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * TaskBeneficiaryResponse
 */
public class TaskBeneficiaryResponse {
  public record TaskBeneficiary(UUID taskBeneficiaryId, List<Map<String, String>> beneficiary,
      List<Map<String, String>> assignedBy, LocalDateTime assignedDate, boolean isRemoved,
      LocalDateTime removedDate) {
  }

  public record TaskBeneficiaries(List<TaskBeneficiary> taskBeneficiaries, long totalElements,
      int totalPages) {
  }
}
