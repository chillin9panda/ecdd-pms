package dev.chillin9panda.ecdd_pms.response;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * EmploymentTypeResponse
 */
public class EmploymentTypeResponse {
  public record EmploymentType(
      UUID id, String name, String description, LocalDateTime createdDate,
      List<Map<String, String>> createdBy) {
  }

  public record EmploymentTypes(
      List<EmploymentType> employmentTypes, long totalElements, int totalPages) {
  }
}
