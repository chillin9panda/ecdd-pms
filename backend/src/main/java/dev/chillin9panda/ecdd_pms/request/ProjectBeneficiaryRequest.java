package dev.chillin9panda.ecdd_pms.request;

import java.util.List;
import java.util.UUID;

/**
 * ProjectBeneficiaryRequest
 */
public class ProjectBeneficiaryRequest {
  public record Assign(List<UUID> beneficiaryIds, UUID projectId) {
  }

  public record Remove(UUID beneficiaryId, UUID projectId) {
  }
}
