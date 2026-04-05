package dev.chillin9panda.ecdd_pms.model;

import java.time.LocalDateTime;
import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

/**
 * ProjectStatusChangeLog
 */
@Entity
@Table(name = "project_status_change_logs")
public class ProjectStatusChangeLog {
  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  @Column(name = "id")
  private UUID id;

  @ManyToOne
  @JoinColumn(name = "project_id")
  private Project project;

  @Column(name = "reason")
  private String reason;

  @ManyToOne
  @JoinColumn(name = "from_status_id")
  private ProjectStatus changedFrom;

  @ManyToOne
  @JoinColumn(name = "to_status_id")
  private ProjectStatus changedTo;

  @Column(name = "changed_date", updatable = false, nullable = false)
  private LocalDateTime changedDate;

  @ManyToOne
  @JoinColumn(name = "changed_by_id")
  private User changedBy;

  public ProjectStatusChangeLog() {
  }

  public ProjectStatusChangeLog(Project project, String reason, ProjectStatus changedFrom,
      ProjectStatus changedTo, User changedBy) {
    this.project = project;
    this.reason = reason;
    this.changedFrom = changedFrom;
    this.changedTo = changedTo;
    this.changedBy = changedBy;
  }

  @PrePersist
  protected void onCreate() {
    this.changedDate = LocalDateTime.now();
  }

  public UUID getId() {
    return id;
  }

  public void setId(UUID id) {
    this.id = id;
  }

  public Project getProject() {
    return project;
  }

  public void setProject(Project project) {
    this.project = project;
  }

  public String getReason() {
    return reason;
  }

  public void setReason(String reason) {
    this.reason = reason;
  }

  public ProjectStatus getChangedFrom() {
    return changedFrom;
  }

  public void setChangedFrom(ProjectStatus changedFrom) {
    this.changedFrom = changedFrom;
  }

  public ProjectStatus getChangedTo() {
    return changedTo;
  }

  public void setChangedTo(ProjectStatus changedTo) {
    this.changedTo = changedTo;
  }

  public LocalDateTime getChangedDate() {
    return changedDate;
  }

  public User getChangedBy() {
    return changedBy;
  }

  public void setChangedBy(User changedBy) {
    this.changedBy = changedBy;
  }
}
