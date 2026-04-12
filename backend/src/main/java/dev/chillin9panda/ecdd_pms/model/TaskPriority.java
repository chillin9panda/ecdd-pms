package dev.chillin9panda.ecdd_pms.model;

import dev.chillin9panda.ecdd_pms.model.BaseLookup.PriorityAndStatus;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

/**
 * TaskPriority
 */
@Entity
@Table(name = "task_priority")
public class TaskPriority extends PriorityAndStatus {
  public TaskPriority() {
  }

  public TaskPriority(String name, String description, User createdBy) {
    this.setName(name);
    this.setDescription(description);
    this.setCreatedBy(createdBy);
  }

}
