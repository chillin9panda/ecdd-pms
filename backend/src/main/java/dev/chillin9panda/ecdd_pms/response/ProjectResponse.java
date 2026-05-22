package dev.chillin9panda.ecdd_pms.response;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * ProjectResponse
 */
public class ProjectResponse {
  public record Detail(UUID id, String name, String description, String scope, LocalDateTime deadline,
      LocalDateTime startDate, LocalDateTime completedDate, boolean isComplete, LocalDateTime createdDate,
      List<Map<String, String>> createdBy, String projectStatus) {
  }

  public record Project(UUID id, String name, String status, LocalDateTime deadline,
      boolean isComplete) {
  }

  public record Projects(List<Project> projects, long totalElements, int totalPages) {
  }

  public record ProjectMinimal(UUID id, String name) {
  }

  public record ProjectsMinimal(List<ProjectMinimal> projects) {
  }
}
