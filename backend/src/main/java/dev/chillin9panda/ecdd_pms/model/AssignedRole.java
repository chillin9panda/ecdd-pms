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
 * AssignedRoles
 */
@Entity
@Table(name = "assigned_roles")
public class AssignedRole {
  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  @Column(name = "id")
  private UUID id;

  @ManyToOne
  @JoinColumn(name = "user_id")
  private User user;

  @ManyToOne
  @JoinColumn(name = "role_id")
  private Role role;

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

  public AssignedRole() {
  }

  public AssignedRole(User user, Role role, User assignedBy) {
    this.user = user;
    this.role = role;
    this.assignedBy = assignedBy;
  }

  public User getUser() {
    return user;
  }

  public void setUser(User user) {
    this.user = user;
  }

  public Role getRole() {
    return role;
  }

  public void setRole(Role role) {
    this.role = role;
  }

  public void setId(UUID id) {
    this.id = id;
  }

  public void setAssignedBy(User assignedBy) {
    this.assignedBy = assignedBy;
  }

  public void setAssignedDate(LocalDateTime assignedDate) {
    this.assignedDate = assignedDate;
  }

  public void setDeleted(boolean isDeleted) {
    this.isDeleted = isDeleted;
  }

  public void setDeletedBy(User deletedBy) {
    this.deletedBy = deletedBy;
  }

  public void setDeletedDate(LocalDateTime deletedDate) {
    this.deletedDate = deletedDate;
  }

  public UUID getId() {
    return id;
  }

  public User getAssignedBy() {
    return assignedBy;
  }

  public LocalDateTime getAssignedDate() {
    return assignedDate;
  }

  public boolean isDeleted() {
    return isDeleted;
  }

  public User getDeletedBy() {
    return deletedBy;
  }

  public LocalDateTime getDeletedDate() {
    return deletedDate;
  }
}
