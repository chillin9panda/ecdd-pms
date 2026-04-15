package dev.chillin9panda.ecdd_pms.model;

import java.time.LocalDateTime;

import dev.chillin9panda.ecdd_pms.model.BaseLookup.ProjectAndTaskBase;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

/**
 * Project
 */
@Entity
@Table(name = "projects")
public class Project extends ProjectAndTaskBase {

  @ManyToOne
  @JoinColumn(name = "project_status_id")
  private ProjectStatus status;

  @ManyToOne
  @JoinColumn(name = "project_priority_id")
  private ProjectPriority priority;

  public Project() {
  }

  public Project(String name, String description, String scope, LocalDateTime deadline, User createdBy,
      ProjectPriority projectPriority, ProjectStatus projectStatus) {
    this.setName(name);
    this.setDescription(description);
    this.setScope(scope);
    this.setDeadline(deadline);
    this.setCreatedBy(createdBy);
    this.priority = projectPriority;
    this.status = projectStatus;
  }

  public ProjectStatus getStatus() {
    return status;
  }

  public void setStatus(ProjectStatus status) {
    this.status = status;
  }

  public ProjectPriority getPriority() {
    return priority;
  }

  public void setPriority(ProjectPriority priority) {
    this.priority = priority;
  }

}
