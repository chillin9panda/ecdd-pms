package dev.chillin9panda.ecdd_pms.response;

import java.util.List;
import java.util.Map;

/**
 * ProjectStatusChangeLogResponse
 */
public class ProjectStatusChangeLogResponse {
  public record Log(String reason, String changedFrom, String changedTo,
      List<Map<String, String>> changedBy) {
  }

  public record Logs(List<Log> logs, long totalElements, int totalPages) {
  }
}
