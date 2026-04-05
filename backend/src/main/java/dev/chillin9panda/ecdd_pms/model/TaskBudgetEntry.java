package dev.chillin9panda.ecdd_pms.model;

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

  public Task getTask() {
    return task;
  }

  public void setTask(Task task) {
    this.task = task;
  }
}
