package dev.chillin9panda.ecdd_pms.model;

import dev.chillin9panda.ecdd_pms.model.BaseLookup.PriorityAndStatus;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

/**
 * ProjectPriority
 */
@Entity
@Table(name = "project_priority")
public class ProjectPriority extends PriorityAndStatus {
  public ProjectPriority() {
  }

  public ProjectPriority(String name, String description, User createdBy) {
    this.setName(name);
    this.setDescription(description);
    this.setCreatedBy(createdBy);
  }
}
