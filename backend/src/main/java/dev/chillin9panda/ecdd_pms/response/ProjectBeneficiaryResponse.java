package dev.chillin9panda.ecdd_pms.response;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * ProjectBeneficiaryResponse
 */
public class ProjectBeneficiaryResponse {
  public record ProjectBeneficiary(UUID projectId, List<Map<String, String>> beneficiary,
      List<Map<String, String>> assignedBy, LocalDateTime assignedDate, boolean isRemoved,
      LocalDateTime removedDate) {
  }

  public record ProjectBeneficiaries(List<ProjectBeneficiary> projectBeneficiaries, long totalElements,
      int totalPages) {
  }
}
