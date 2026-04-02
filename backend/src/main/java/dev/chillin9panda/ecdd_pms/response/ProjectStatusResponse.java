package dev.chillin9panda.ecdd_pms.response;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * ProjectStatusResponse
 */
public class ProjectStatusResponse {
  public record Status(UUID id, String name, String description, LocalDateTime createdDate,
      List<Map<String, String>> createdBy) {
  }

  public record Statuses(List<Status> statuses, long totalElements, int totalPages) {
  }

  public record StatusMinimal(UUID id, String name) {
  }

  public record StatusesMinimal(List<StatusMinimal> statuses) {
  }
}
