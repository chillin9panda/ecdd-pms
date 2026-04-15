package dev.chillin9panda.ecdd_pms.response;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * ProjectPriorityResponse
 */
public class ProjectPriorityResponse {
  public record Priority(UUID id, String name, String description, LocalDateTime createdDate,
      List<Map<String, String>> createdBy) {
  }

  public record Priorities(List<Priority> priorities, long totalElements, int totalPages) {
  }

  public record PriorityMinimal(UUID id, String name) {
  }

  public record PrioritiesMinimal(List<PriorityMinimal> priorities) {
  }
}
