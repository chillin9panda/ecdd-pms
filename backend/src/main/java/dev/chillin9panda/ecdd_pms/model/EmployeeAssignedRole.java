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
 * EmployeeAssignedRole
 */
@Entity
@Table(name = "employee_assigned_roles")
public class EmployeeAssignedRole {
  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  @Column(name = "id")
  private UUID id;

  @ManyToOne
  @JoinColumn(name = "employee_id")
  private Employee employee;

  @ManyToOne
  @JoinColumn(name = "role_id")
  private EmployeeRole employeeRole;

  @ManyToOne
  @JoinColumn(name = "assigned_by_id")
  private Employee assignedBy;

  @Column(name = "assigned_date", updatable = false, nullable = false)
  private LocalDateTime assignedDate;

  @Column(name = "is_deleted")
  private boolean isDeleted;

  @ManyToOne
  @JoinColumn(name = "deleted_by_id")
  private Employee deletedBy;

  @Column(name = "deleted_date", updatable = false, nullable = false)
  private LocalDateTime deletedDate;

  @PrePersist
  protected void onCreate() {
    this.assignedDate = LocalDateTime.now();
  }

  public UUID getId() {
    return id;
  }

  public void setId(UUID id) {
    this.id = id;
  }

  public Employee getEmployee() {
    return employee;
  }

  public void setEmployee(Employee employee) {
    this.employee = employee;
  }

  public EmployeeRole getEmployeeRole() {
    return employeeRole;
  }

  public void setEmployeeRole(EmployeeRole employeeRole) {
    this.employeeRole = employeeRole;
  }

  public Employee getAssignedBy() {
    return assignedBy;
  }

  public void setAssignedBy(Employee assignedBy) {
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

  public Employee getDeletedBy() {
    return deletedBy;
  }

  public void setDeletedBy(Employee deletedBy) {
    this.deletedBy = deletedBy;
  }

  public LocalDateTime getDeletedDate() {
    return deletedDate;
  }

  public void setDeletedDate(LocalDateTime deletedDate) {
    this.deletedDate = deletedDate;
  }
}
