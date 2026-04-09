package dev.chillin9panda.ecdd_pms.model;

import dev.chillin9panda.ecdd_pms.model.BaseLookup.BeneficiariesBase;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

/**
 * TaskBeneficiary
 */
@Entity
@Table(name = "task_beneficiary")
public class TaskBeneficiary extends BeneficiariesBase {
  @ManyToOne
  @JoinColumn(name = "task_id")
  private Task task;

  public TaskBeneficiary() {
  }

  public TaskBeneficiary(Task task, Beneficiary beneficiary, User assignedBy) {
    this.task = task;
    this.setBeneficiary(beneficiary);
    this.setAssignedBy(assignedBy);
  }

  public Task getTask() {
    return task;
  }

  public void setTask(Task task) {
    this.task = task;
  }
}
