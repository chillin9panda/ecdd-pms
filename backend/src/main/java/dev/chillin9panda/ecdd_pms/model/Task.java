package dev.chillin9panda.ecdd_pms.model;

import java.time.LocalDateTime;

import dev.chillin9panda.ecdd_pms.model.BaseLookup.ProjectAndTaskBase;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

/**
 * Task
 */
@Entity
@Table(name = "tasks")
public class Task extends ProjectAndTaskBase {

  @ManyToOne
  @JoinColumn(name = "project_id")
  private Project project;

  @Column(name = "priority")
  private String priority;

  public String getPriority() {
    return priority;
  }

  public Task(String name, String description, String scope, LocalDateTime deadline, LocalDateTime startDate,
      String status, String priority, Project project, User createdBy) {
    this.setStatus(status);
    this.project = project;
    this.priority = priority;
    this.setName(name);
    this.setDescription(description);
    this.setScope(scope);
    this.setDeadline(deadline);
    this.setStartDate(startDate);
    this.setStatus(status);
    this.setCreatedBy(createdBy);
  }

  public Project getProject() {
    return project;
  }

  public void setProject(Project project) {
    this.project = project;
  }

  public void setPriority(String priority) {
    this.priority = priority;
  }

  public Task() {
  }

}
