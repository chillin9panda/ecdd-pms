package dev.chillin9panda.ecdd_pms.response;

import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * EmploymentTypeResponse
 */
public class EmploymentTypeResponse {
  public record EmploymentType(
      UUID id, String name, String description, List<Map<String, String>> createdBy) {
  }

  public record EmplymentTypes(
      List<EmploymentType> employmentTypes, long totalElements, int totalPages) {
  }
}
