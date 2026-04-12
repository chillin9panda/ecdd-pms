package dev.chillin9panda.ecdd_pms.response;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * TaskDependencyResponse
 */
public class TaskDependencyResponse {
  public record Dependent(UUID id, List<Map<String, String>> dependentTasks, String dependencyType,
      boolean isComplete, LocalDateTime createdDate, List<Map<String, String>> createdBy) {
  }

  public record Dependents(List<Dependent> dependents, long totalElements, int totalPages) {
  }
}
