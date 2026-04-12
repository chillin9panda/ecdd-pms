package dev.chillin9panda.ecdd_pms.model;

import java.math.BigDecimal;

import dev.chillin9panda.ecdd_pms.enums.BudgetEntryType;
import dev.chillin9panda.ecdd_pms.model.BaseLookup.BudgetEntryBase;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

/**
 * TaskBudgetEntry
 */
@Entity
@Table(name = "task_budget_entry")
public class TaskBudgetEntry extends BudgetEntryBase {
  @ManyToOne
  @JoinColumn(name = "task_id")
  private Task task;

  public TaskBudgetEntry() {
  }

  public TaskBudgetEntry(Task task, BigDecimal amount, String reason, BudgetEntryType entryType,
      User createdBy) {
    this.task = task;
    this.setAmount(amount);
    this.setReason(reason);
    this.setEntryType(entryType);
    this.setCreatedBy(createdBy);
  }

  public Task getTask() {
    return task;
  }

  public void setTask(Task task) {
    this.task = task;
  }
}
