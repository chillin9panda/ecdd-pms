package dev.chillin9panda.ecdd_pms.response;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * ProjectTimeChangeLogResponse
 */
public class ProjectTimeChangeLogResponse {
  public record Log(String reason, String changed, LocalDateTime changedFrom, LocalDateTime changedTo,
      List<Map<String, String>> changedBy) {
  }

  public record Logs(List<Log> logs, long totalElements, int totalPages) {
  }
}
