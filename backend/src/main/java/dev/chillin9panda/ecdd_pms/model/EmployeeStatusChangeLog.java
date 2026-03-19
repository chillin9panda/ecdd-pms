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
 * EmployeeStatusChangeLog
 */
@Entity
@Table(name = "employee_status_change_logs")
public class EmployeeStatusChangeLog {
  @Id
  @Column(name = "id")
  @GeneratedValue(strategy = GenerationType.UUID)
  private UUID id;

  @ManyToOne
  @JoinColumn(name = "employee_id")
  private Employee employee;

  @Column(name = "reason")
  private String reason;

  @ManyToOne
  @JoinColumn(name = "changed_from_id")
  private EmployeeStatus changedFrom;

  @ManyToOne
  @JoinColumn(name = "changed_to_id")
  private EmployeeStatus changedTo;

  @Column(name = "changed_date", nullable = false, updatable = false)
  private LocalDateTime changedDate;

  @ManyToOne
  @JoinColumn(name = "changed_by_id")
  private User changedBy;

  public EmployeeStatusChangeLog() {
  }

  public EmployeeStatusChangeLog(
      Employee employee,
      String reason,
      EmployeeStatus changedFrom,
      EmployeeStatus changedTo,
      User changedBy) {
    this.employee = employee;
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

  public Employee getEmployee() {
    return employee;
  }

  public void setEmployee(Employee employee) {
    this.employee = employee;
  }

  public String getReason() {
    return reason;
  }

  public void setReason(String reason) {
    this.reason = reason;
  }

  public EmployeeStatus getChangedFrom() {
    return changedFrom;
  }

  public void setChangedFrom(EmployeeStatus changedFrom) {
    this.changedFrom = changedFrom;
  }

  public EmployeeStatus getChangedTo() {
    return changedTo;
  }

  public void setChangedTo(EmployeeStatus changedTo) {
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
