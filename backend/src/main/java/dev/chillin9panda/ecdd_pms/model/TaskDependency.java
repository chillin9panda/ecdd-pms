package dev.chillin9panda.ecdd_pms.model;

import java.time.LocalDateTime;
import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

/**
 * TaskDependency
 */
@Entity
@Table(name = "task_dependency")
public class TaskDependency {
  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  @Column(name = "id")
  private UUID id;

  @ManyToOne
  @JoinColumn(name = "predecessor_task_id")
  private Task predecessorTask;

  @ManyToOne
  @JoinColumn(name = "successor_task_id")
  private Task successorTask;

  @Enumerated(EnumType.STRING)
  @Column(name = "dependency_type")
  private DependencyType dependencyType;

  @Column(name = "created_date", updatable = false, nullable = false)
  private LocalDateTime createdData;

  @ManyToOne
  @JoinColumn(name = "created_by_id")
  private User createdBy;

  @Column(name = "is_deleted")
  private boolean isDeleted;

  @Column(name = "deleted_date")
  private LocalDateTime deletedDate;

  @ManyToOne
  @JoinColumn(name = "deleted_by_id")
  private User deletedBy;

  public TaskDependency() {
  }

  public TaskDependency(Task predecessorTask, Task successorTask, DependencyType dependencyType, User createdBy) {
    this.predecessorTask = predecessorTask;
    this.successorTask = successorTask;
    this.dependencyType = dependencyType;
    this.createdBy = createdBy;
  }

  public enum DependencyType {
    FINISH_TO_START("Finish to Start"),
    START_TO_START("Start to Start"),
    FINISH_TO_FINISH("Finish to Finish"),
    START_TO_FINISH("Start to Finish");

    private final String label;

    DependencyType(String label) {
      this.label = label;
    }

    public String getLabel() {
      return label;
    }
  }

  @PrePersist
  protected void onCreate() {
    this.createdData = LocalDateTime.now();
    this.isDeleted = false;
  }

  public UUID getId() {
    return id;
  }

  public void setId(UUID id) {
    this.id = id;
  }

  public Task getPredecessorTask() {
    return predecessorTask;
  }

  public void setPredecessorTask(Task predecessorTask) {
    this.predecessorTask = predecessorTask;
  }

  public Task getSuccessorTask() {
    return successorTask;
  }

  public void setSuccessorTask(Task successorTask) {
    this.successorTask = successorTask;
  }

  public DependencyType getDependencyType() {
    return dependencyType;
  }

  public void setDependencyType(DependencyType dependencyType) {
    this.dependencyType = dependencyType;
  }

  public LocalDateTime getCreatedData() {
    return createdData;
  }

  public User getCreatedBy() {
    return createdBy;
  }

  public void setCreatedBy(User createdBy) {
    this.createdBy = createdBy;
  }

  public boolean isDeleted() {
    return isDeleted;
  }

  public void setDeleted(boolean isDeleted) {
    this.isDeleted = isDeleted;
  }

  public LocalDateTime getDeletedDate() {
    return deletedDate;
  }

  public void setDeletedDate(LocalDateTime deletedDate) {
    this.deletedDate = deletedDate;
  }

  public User getDeletedBy() {
    return deletedBy;
  }

  public void setDeletedBy(User deletedBy) {
    this.deletedBy = deletedBy;
  }
}
