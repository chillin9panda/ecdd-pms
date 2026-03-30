package dev.chillin9panda.ecdd_pms.response;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * BeneficiaryTypeResponse
 */
public class BeneficiaryTypeResponse {
  public record BeneficiaryType(UUID id, String name, String category, String description,
      List<Map<String, String>> createdBy, LocalDateTime createdDate) {
  }

  public record BeneficiaryTypes(List<BeneficiaryType> beneficiaryTypes,
      long totalElements, int totalPages) {
  }

  public record BeneficiaryTypeMinimal(UUID id, String name) {
  }

  public record BeneficiaryTypesMinimal(List<BeneficiaryTypeMinimal> beneficiaryTypes) {
  }
}
