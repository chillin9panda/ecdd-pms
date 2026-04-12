package dev.chillin9panda.ecdd_pms.model;

import java.time.LocalDateTime;

import dev.chillin9panda.ecdd_pms.model.BaseLookup.TimeChangeLogBase;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

/**
 * ProjectTimeLog
 */
@Entity
@Table(name = "project_time_change_logs")
public class ProjectTimeChangeLog extends TimeChangeLogBase {
  @ManyToOne
  @JoinColumn(name = "project_id")
  private Project project;

  public Project getProject() {
    return project;
  }

  public void setProject(Project project) {
    this.project = project;
  }

  public ProjectTimeChangeLog() {
  }

  public ProjectTimeChangeLog(Project project, String reason, String changed, LocalDateTime changedFrom,
      LocalDateTime changedTo, User changedBy) {
    this.project = project;
    this.setReason(reason);
    this.setChanged(changed);
    this.setChangedFrom(changedFrom);
    this.setChangedTo(changedTo);
    this.setChangedBy(changedBy);
  }
}
