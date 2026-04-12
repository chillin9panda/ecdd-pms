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
 * TaskPriorityChangeLog
 */
@Entity
@Table(name = "task_priority_change_logs")
public class TaskPriorityChangeLog {
  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  @Column(name = "id")
  private UUID id;

  @ManyToOne
  @JoinColumn(name = "task_id")
  private Task task;

  @Column(name = "reason")
  private String reason;

  @ManyToOne
  @JoinColumn(name = "from_priority_id")
  private TaskPriority changedFrom;

  @ManyToOne
  @JoinColumn(name = "to_priority_id")
  private TaskPriority changedTo;

  @Column(name = "changed_date", updatable = false, nullable = false)
  private LocalDateTime changedDate;

  @ManyToOne
  @JoinColumn(name = "changed_by_id")
  private User changedBy;

  public TaskPriorityChangeLog() {
  }

  public TaskPriorityChangeLog(Task task, String reason, TaskPriority changedFrom, TaskPriority changedTo,
      User changedBy) {
    this.task = task;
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

  public Task getTask() {
    return task;
  }

  public void setTask(Task task) {
    this.task = task;
  }

  public String getReason() {
    return reason;
  }

  public void setReason(String reason) {
    this.reason = reason;
  }

  public TaskPriority getChangedFrom() {
    return changedFrom;
  }

  public void setChangedFrom(TaskPriority changedFrom) {
    this.changedFrom = changedFrom;
  }

  public TaskPriority getChangedTo() {
    return changedTo;
  }

  public void setChangedTo(TaskPriority changedTo) {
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
