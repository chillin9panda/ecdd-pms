package dev.chillin9panda.ecdd_pms.model;

import dev.chillin9panda.ecdd_pms.model.BaseLookup.TimeChangeLogBase;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

/**
 * TaskTimeLog
 */
@Entity
@Table(name = "task_time_change_logs")
public class TaskTimeChangeLog extends TimeChangeLogBase {
  @ManyToOne
  @JoinColumn(name = "task_id")
  private Task task;

  public Task getTask() {
    return task;
  }

  public void setTask(Task task) {
    this.task = task;
  }
}
