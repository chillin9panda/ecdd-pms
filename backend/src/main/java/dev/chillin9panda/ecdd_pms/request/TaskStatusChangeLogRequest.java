package dev.chillin9panda.ecdd_pms.request;

import dev.chillin9panda.ecdd_pms.model.Task;
import dev.chillin9panda.ecdd_pms.model.TaskStatus;

/**
 * TaskStatusChangeLogRequest
 */
public class TaskStatusChangeLogRequest {
  public record AddEntry(Task task, String reason, TaskStatus changedFrom,
      TaskStatus changedTo) {
  }
}
