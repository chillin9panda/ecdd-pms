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
 * ChangeLog
 */
@Entity
@Table(name = "change_logs")
public class ChangeLog {
  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  @Column(name = "id")
  private UUID id;

  @Column(name = "reason")
  private String reason;

  // Time
  @Column(name = "time_changed")
  private String timeChanged; // eg, Start date, end date ...

  @Column(name = "old_time")
  private LocalDateTime oldTime;

  @Column(name = "new_time")
  private LocalDateTime newTime;

  // Status
  @Column(name = "old_status")
  private String oldStatus;

  @Column(name = "new_status")
  private String newStatus;

  // Priority
  @Column(name = "old_priority")
  private String oldPriority;

  @Column(name = "new_priority")
  private String newPriority;

  @ManyToOne
  @JoinColumn(name = "task_id")
  private Task task;

  @ManyToOne
  @JoinColumn(name = "project_id")
  private Project project;

  @Column(name = "created_date", updatable = false, nullable = false)
  private LocalDateTime createdDate;

  @ManyToOne
  @JoinColumn(name = "created_by_id", updatable = false, nullable = false)
  private User createdBy;

  public ChangeLog() {
  }

  public ChangeLog(String reason, Task task, Project project, String changed, LocalDateTime oldTime,
      LocalDateTime newTime, User createdBy) {
    this.reason = reason;
    this.task = task;
    this.project = project;
    this.timeChanged = changed;
    this.oldTime = oldTime;
    this.newTime = newTime;
    this.createdBy = createdBy;
  }

  public ChangeLog(String reason, Task task, Project project, String oldStatus, String newStatus, User createdBy) {
    this.reason = reason;
    this.task = task;
    this.project = project;
    this.oldStatus = oldStatus;
    this.newStatus = newStatus;
    this.createdBy = createdBy;
  }

  public ChangeLog(String reason, Project project, Task task, String oldPriority, String newPriority,
      User createdBy) {
    this.reason = reason;
    this.task = task;
    this.project = project;
    this.oldPriority = oldPriority;
    this.newPriority = newPriority;
    this.createdBy = createdBy;
  }

  @PrePersist
  protected void onCreate() {
    this.createdDate = LocalDateTime.now();
  }

  public UUID getId() {
    return id;
  }

  public void setId(UUID id) {
    this.id = id;
  }

  public String getReason() {
    return reason;
  }

  public void setReason(String reason) {
    this.reason = reason;
  }

  public String getTimeChanged() {
    return timeChanged;
  }

  public void setTimeChanged(String timeChanged) {
    this.timeChanged = timeChanged;
  }

  public LocalDateTime getOldTime() {
    return oldTime;
  }

  public void setOldTime(LocalDateTime oldTime) {
    this.oldTime = oldTime;
  }

  public LocalDateTime getNewTime() {
    return newTime;
  }

  public void setNewTime(LocalDateTime newTime) {
    this.newTime = newTime;
  }

  public String getOldStatus() {
    return oldStatus;
  }

  public void setOldStatus(String oldStatus) {
    this.oldStatus = oldStatus;
  }

  public String getNewStatus() {
    return newStatus;
  }

  public void setNewStatus(String newStatus) {
    this.newStatus = newStatus;
  }

  public String getOldPriority() {
    return oldPriority;
  }

  public void setOldPriority(String oldPriority) {
    this.oldPriority = oldPriority;
  }

  public String getNewPriority() {
    return newPriority;
  }

  public void setNewPriority(String newPriority) {
    this.newPriority = newPriority;
  }

  public Task getTask() {
    return task;
  }

  public void setTask(Task task) {
    this.task = task;
  }

  public Project getProject() {
    return project;
  }

  public void setProject(Project project) {
    this.project = project;
  }

  public LocalDateTime getCreatedDate() {
    return createdDate;
  }

  public User getCreatedBy() {
    return createdBy;
  }

  public void setCreatedBy(User createdBy) {
    this.createdBy = createdBy;
  }

}
