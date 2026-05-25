package dev.chillin9panda.ecdd_pms.response;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * IndividualDisabilityResponse
 */
public class IndividualDisabilityResponse {
  public record GetDisability(UUID id, List<Map<String, String>> disabilityType, LocalDateTime createdDate,
      List<Map<String, String>> createdBy) {
  }

  public record GetDisabilities(List<GetDisability> disabilities) {
  }
}
