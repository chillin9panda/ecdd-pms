package dev.chillin9panda.ecdd_pms.model;

import dev.chillin9panda.ecdd_pms.model.BaseLookup.PriorityAndStatus;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

/**
 * TaskStatus
 */
@Entity
@Table(name = "task_status")
public class TaskStatus extends PriorityAndStatus {
  public TaskStatus() {
  }

  public TaskStatus(String name, String description, User createdBy) {
    this.setName(name);
    this.setDescription(description);
    this.setCreatedBy(createdBy);
  }

}
