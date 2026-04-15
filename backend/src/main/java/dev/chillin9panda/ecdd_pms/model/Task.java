package dev.chillin9panda.ecdd_pms.model;

import java.time.LocalDateTime;

import dev.chillin9panda.ecdd_pms.model.BaseLookup.ProjectAndTaskBase;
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

  @ManyToOne
  @JoinColumn(name = "task_status_id")
  private TaskStatus status;

  public Task() {
  }

  public Task(String name, String description, String scope, LocalDateTime deadline, LocalDateTime startDate,
      TaskStatus status, Project project, User createdBy) {
    this.status = status;
    this.project = project;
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

  public TaskStatus getStatus() {
    return status;
  }

  public void setStatus(TaskStatus status) {
    this.status = status;
  }

}
