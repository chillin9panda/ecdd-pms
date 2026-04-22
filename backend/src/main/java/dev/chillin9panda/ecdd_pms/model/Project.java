package dev.chillin9panda.ecdd_pms.model;

import java.time.LocalDateTime;

import dev.chillin9panda.ecdd_pms.model.BaseLookup.ProjectAndTaskBase;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

/**
 * Project
 */
@Entity
@Table(name = "projects")
public class Project extends ProjectAndTaskBase {

  public Project() {
  }

  public Project(String name, String description, String scope, LocalDateTime deadline, User createdBy,
      String projectStatus) {
    this.setName(name);
    this.setDescription(description);
    this.setScope(scope);
    this.setDeadline(deadline);
    this.setCreatedBy(createdBy);
    this.setStatus(projectStatus);
  }
}
