package dev.chillin9panda.ecdd_pms.response;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * EmployeeStatusResponse
 */
public class EmployeeStatusResponse {
  public record EmployeeStatus(
      UUID id, String name, String description, LocalDateTime createdDate,
      List<Map<String, String>> createdBy) {
  }

  public record EmployeeStatuses(
      List<EmployeeStatus> employmentTypes, long totalElements, int totalPages) {
  }
}
