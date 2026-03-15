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
 * TaskTimeLog
 */
@Entity
@Table(name = "task_time_change_logs")
public class TaskTimeChangeLog {
  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  @Column(name = "id")
  private UUID id;

  @ManyToOne
  @JoinColumn(name = "task_id")
  private Task task;

  @Column(name = "reason")
  private String reason;

  @Column(name = "changed")
  private String changed;

  @ManyToOne
  @JoinColumn(name = "from")
  private LocalDateTime changedFrom;

  @ManyToOne
  @JoinColumn(name = "to")
  private LocalDateTime changedTo;

  @Column(name = "changed_date", updatable = false, nullable = false)
  private LocalDateTime changedDate;

  @ManyToOne
  @JoinColumn(name = "changed_by_id")
  private User changedBy;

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

  public Task getTask() {
    return task;
  }

  public void setTask(Task task) {
    this.task = task;
  }

  public String getChanged() {
    return changed;
  }

  public void setChanged(String changed) {
    this.changed = changed;
  }

  public String getReason() {
    return reason;
  }

  public void setReason(String reason) {
    this.reason = reason;
  }

  public LocalDateTime getChangedFrom() {
    return changedFrom;
  }

  public void setChangedFrom(LocalDateTime changedFrom) {
    this.changedFrom = changedFrom;
  }

  public LocalDateTime getChangedTo() {
    return changedTo;
  }

  public void setChangedTo(LocalDateTime changedTo) {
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
