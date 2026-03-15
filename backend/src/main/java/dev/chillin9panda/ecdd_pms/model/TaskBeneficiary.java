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
 * TaskBeneficiary
 */
@Entity
@Table(name = "task_beneficiary")
public class TaskBeneficiary {
  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  @Column(name = "id")
  private UUID id;

  @ManyToOne
  @JoinColumn(name = "task_id")
  private Task task;

  @ManyToOne
  @JoinColumn(name = "beneficiary_id")
  private Beneficiary beneficiary;

  @ManyToOne
  @JoinColumn(name = "assigned_by_id")
  private User assignedBy;

  @Column(name = "assigned_date", nullable = false, updatable = false)
  private LocalDateTime assignedDate;

  @Column(name = "is_removed")
  private boolean isRemoved;

  @Column(name = "removed_date")
  private LocalDateTime removedDate;

  @ManyToOne
  @JoinColumn(name = "removed_by_id")
  private User removedBy;

  @PrePersist
  protected void onCreate() {
    this.assignedDate = LocalDateTime.now();
    this.isRemoved = false;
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

  public Beneficiary getBeneficiary() {
    return beneficiary;
  }

  public void setBeneficiary(Beneficiary beneficiary) {
    this.beneficiary = beneficiary;
  }

  public User getAssignedBy() {
    return assignedBy;
  }

  public void setAssignedBy(User assignedBy) {
    this.assignedBy = assignedBy;
  }

  public LocalDateTime getAssignedDate() {
    return assignedDate;
  }

  public boolean isRemoved() {
    return isRemoved;
  }

  public void setRemoved(boolean isRemoved) {
    this.isRemoved = isRemoved;
  }

  public LocalDateTime getRemovedDate() {
    return removedDate;
  }

  public void setRemovedDate(LocalDateTime removedDate) {
    this.removedDate = removedDate;
  }

  public User getRemovedBy() {
    return removedBy;
  }

  public void setRemovedBy(User removedBy) {
    this.removedBy = removedBy;
  }
}
