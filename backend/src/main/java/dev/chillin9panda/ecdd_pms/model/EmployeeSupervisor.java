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
 * EmployeeSupervisor
 */
@Entity
@Table(name = "employee_supervisors")
public class EmployeeSupervisor {
  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  @Column(name = "id")
  private UUID id;

  @Column(name = "from_date")
  private LocalDateTime fromDate;

  @Column(name = "to_date")
  private LocalDateTime toDate;

  @Column(name = "early_termination")
  private LocalDateTime earlyTermination;

  @Column(name = "early_termination_reason")
  private String earlyTerminationReason;

  @Column(name = "is_active")
  private boolean isActive;

  @ManyToOne
  @JoinColumn(name = "supervisor_id")
  private Employee supervisor;

  @ManyToOne
  @JoinColumn(name = "supervisee_id")
  private Employee supervisee;

  @Column(name = "assigned_date", nullable = false, updatable = false)
  private LocalDateTime assignedDate;

  @ManyToOne
  @JoinColumn(name = "assigned_by")
  private User assignedBy;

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

  public LocalDateTime getFromDate() {
    return fromDate;
  }

  public void setFromDate(LocalDateTime fromDate) {
    this.fromDate = fromDate;
  }

  public LocalDateTime getToDate() {
    return toDate;
  }

  public void setToDate(LocalDateTime toDate) {
    this.toDate = toDate;
  }

  public LocalDateTime getEarlyTermination() {
    return earlyTermination;
  }

  public void setEarlyTermination(LocalDateTime earlyTermination) {
    this.earlyTermination = earlyTermination;
  }

  public String getEarlyTerminationReason() {
    return earlyTerminationReason;
  }

  public void setEarlyTerminationReason(String earlyTerminationReason) {
    this.earlyTerminationReason = earlyTerminationReason;
  }

  public boolean isActive() {
    return isActive;
  }

  public void setActive(boolean isActive) {
    this.isActive = isActive;
  }

  public Employee getSupervisor() {
    return supervisor;
  }

  public void setSupervisor(Employee supervisor) {
    this.supervisor = supervisor;
  }

  public Employee getSupervisee() {
    return supervisee;
  }

  public void setSupervisee(Employee supervisee) {
    this.supervisee = supervisee;
  }

  public LocalDateTime getAssignedDate() {
    return assignedDate;
  }

  public User getAssignedBy() {
    return assignedBy;
  }

  public void setAssignedBy(User assignedBy) {
    this.assignedBy = assignedBy;
  }
}
