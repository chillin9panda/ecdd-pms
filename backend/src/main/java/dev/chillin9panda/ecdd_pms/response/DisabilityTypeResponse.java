package dev.chillin9panda.ecdd_pms.response;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * DisabilityTypeResponse
 */
public class DisabilityTypeResponse {
  public record DisabilityType(UUID id, String name, String description,
      List<Map<String, String>> createdBy, LocalDateTime createdDate) {
  }

  public record DisabilityTypes(List<DisabilityType> disabilityTypes,
      long totalElements, int totalPages) {
  }

  public record DisabilityTypeMinimal(UUID id, String name) {
  }

  public record DisabilityTypesMinimal(List<DisabilityTypeMinimal> disabilityTypesMinimal) {
  }
}
