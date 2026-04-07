package dev.chillin9panda.ecdd_pms.response;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * ProjectTypeResponse
 */
public class ProjectTypeResponse {
  public record ProjectType(UUID id, String name, String description, LocalDateTime createdDate,
      List<Map<String, String>> createdBy) {
  }

  public record ProjectTypes(List<ProjectType> projectTypes, long totalElements, int totalPages) {
  }

  public record ProjectTypeMinimal(UUID id, String name) {
  }

  public record ProjectTypesMinimal(List<ProjectTypeMinimal> projectTypes) {
  }
}
