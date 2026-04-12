package dev.chillin9panda.ecdd_pms.request;

import java.time.LocalDateTime;

import dev.chillin9panda.ecdd_pms.model.Task;

/**
 * TaskTimeChangeLogRequest
 */
public class TaskTimeChangeLogRequest {
  public record AddEntry(Task task, String reason, String changed, LocalDateTime changedFrom,
      LocalDateTime changedTo) {
  }
}
