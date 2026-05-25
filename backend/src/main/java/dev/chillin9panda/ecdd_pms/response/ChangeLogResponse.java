package dev.chillin9panda.ecdd_pms.response;

import java.util.List;
import java.util.Map;
import java.time.LocalDateTime;

/**
 * ChangeLogResponse
 */
public class ChangeLogResponse {
  public record TimeChangeLog(List<Map<String, String>> task, List<Map<String, String>> project, String reason,
      String timeChanged, LocalDateTime changedFrom, LocalDateTime changedTo, LocalDateTime createDate,
      List<Map<String, String>> createdBy) {
  }

  public record TimeChangeLogs(List<TimeChangeLog> logs, long totalElements, int totalPages) {
  }

  public record SPChangeLog(List<Map<String, String>> task, List<Map<String, String>> project, String reason,
      String changedFrom, String changedTo,
      LocalDateTime createDate, List<Map<String, String>> createdBy) {
  }

  public record SPChangeLogs(List<SPChangeLog> logs, long totalElements, int totalPages) {
  }
}
