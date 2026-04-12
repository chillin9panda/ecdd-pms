package dev.chillin9panda.ecdd_pms.request;

import dev.chillin9panda.ecdd_pms.model.Task;
import dev.chillin9panda.ecdd_pms.model.TaskPriority;

/**
 * TaskPriorityChangeLogRequest
 */
public class TaskPriorityChangeLogRequest {
  public record AddEntry(Task task, String reason, TaskPriority changedFrom,
      TaskPriority changedTo) {
  }
}
