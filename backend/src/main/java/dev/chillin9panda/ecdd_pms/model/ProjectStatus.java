package dev.chillin9panda.ecdd_pms.model;

import dev.chillin9panda.ecdd_pms.model.BaseLookup.PriorityAndStatus;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

/**
 * ProjectStatus
 */
@Entity
@Table(name = "project_status")
public class ProjectStatus extends PriorityAndStatus {
  public ProjectStatus() {
  }

  public ProjectStatus(String name, String description, User createdBy) {
    this.setName(name);
    this.setDescription(description);
    this.setCreatedBy(createdBy);
  }
}
