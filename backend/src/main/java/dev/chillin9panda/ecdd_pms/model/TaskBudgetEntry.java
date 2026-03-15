package dev.chillin9panda.ecdd_pms.model;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

import dev.chillin9panda.ecdd_pms.enums.BudgetEntryType;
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
 * TaskBudgetEntry
 */
@Entity
@Table(name = "task_budget_entry")
public class TaskBudgetEntry {
  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  @Column(name = "id")
  private UUID id;

  @ManyToOne
  @JoinColumn(name = "task_budget_id")
  private TaskBudget taskBudget;

  @Column(name = "amount")
  private BigDecimal amount;

  @Column(name = "reason")
  private String reason;

  @Enumerated(EnumType.STRING)
  @Column(name = "entry_type")
  private BudgetEntryType entryType;

  @Column(name = "created_date", updatable = false, nullable = false)
  private LocalDateTime createdDate;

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

  @PrePersist
  protected void onCreate() {
    this.createdDate = LocalDateTime.now();
    this.isDeleted = false;
  }

  public UUID getId() {
    return id;
  }

  public void setId(UUID id) {
    this.id = id;
  }

  public TaskBudget getTaskBudget() {
    return taskBudget;
  }

  public void setTaskBudget(TaskBudget taskBudget) {
    this.taskBudget = taskBudget;
  }

  public BigDecimal getAmount() {
    return amount;
  }

  public void setAmount(BigDecimal amount) {
    this.amount = amount;
  }

  public String getReason() {
    return reason;
  }

  public void setReason(String reason) {
    this.reason = reason;
  }

  public BudgetEntryType getEntryType() {
    return entryType;
  }

  public void setEntryType(BudgetEntryType entryType) {
    this.entryType = entryType;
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
