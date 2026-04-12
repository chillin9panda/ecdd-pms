package dev.chillin9panda.ecdd_pms.model.BaseLookup;

import java.time.LocalDateTime;
import java.util.UUID;

import dev.chillin9panda.ecdd_pms.model.User;
import jakarta.persistence.Column;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MappedSuperclass;
import jakarta.persistence.PrePersist;

/**
 * SuperAssignedRole
 */
@MappedSuperclass
public class SuperAssignedRole {
  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  @Column(name = "id")
  private UUID id;

  @ManyToOne
  @JoinColumn(name = "assigned_by_id")
  private User assignedBy;

  @Column(name = "assigned_date", nullable = false, updatable = false)
  private LocalDateTime assignedDate;

  @Column(name = "is_deleted")
  private boolean isDeleted;

  @ManyToOne
  @JoinColumn(name = "deleted_by_id")
  private User deletedBy;

  @Column(name = "deleted_date")
  private LocalDateTime deletedDate;

  @PrePersist
  protected void onCreate() {
    this.assignedDate = LocalDateTime.now();
    this.isDeleted = false;
  }

  public UUID getId() {
    return id;
  }

  public void setId(UUID id) {
    this.id = id;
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

  public boolean isDeleted() {
    return isDeleted;
  }

  public void setDeleted(boolean isDeleted) {
    this.isDeleted = isDeleted;
  }

  public User getDeletedBy() {
    return deletedBy;
  }

  public void setDeletedBy(User deletedBy) {
    this.deletedBy = deletedBy;
  }

  public LocalDateTime getDeletedDate() {
    return deletedDate;
  }

  public void setDeletedDate(LocalDateTime deletedDate) {
    this.deletedDate = deletedDate;
  }

}
