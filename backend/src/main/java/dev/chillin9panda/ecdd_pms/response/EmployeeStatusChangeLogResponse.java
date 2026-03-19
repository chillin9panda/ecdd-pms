package dev.chillin9panda.ecdd_pms.response;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * EmployeeStatusChangeLogResponse
 */
public class EmployeeStatusChangeLogResponse {
  public record Log(UUID id, String employeeName, String reason, String changedFrom, String changedTo,
      LocalDateTime changedDate, List<Map<String, String>> changedBy) {
  }

  public record Logs(List<Log> logs, long totalElements, int totalPages) {
  }
}
