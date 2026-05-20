package dev.chillin9panda.ecdd_pms.response;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * TaskResponse
 */
public class TaskResponse {
  public record Detail(UUID id, String name, String description, String scope, LocalDateTime deadline,
      LocalDateTime startDate, LocalDateTime completedDate, boolean isComplete, LocalDateTime createdDate,
      List<Map<String, String>> createdBy, String taskStatus, String taskPriority) {
  }

  public record Task(UUID id, String name, String status, LocalDateTime deadline,
      boolean isComplete) {
  }

  public record Tasks(List<Task> projects, long totalElements, int totalPages) {
  }

  public record TaskMinimal(UUID id, String name) {
  }

  public record TasksMinimal(List<TaskMinimal> projects) {
  }

}
