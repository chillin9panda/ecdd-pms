package dev.chillin9panda.ecdd_pms.model;

import java.math.BigDecimal;

import dev.chillin9panda.ecdd_pms.enums.BudgetEntryType;
import dev.chillin9panda.ecdd_pms.model.BaseLookup.BudgetEntryBase;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

/**
 * ProjectBudgetEntry
 */
@Entity
@Table(name = "project_budget_entry")
public class ProjectBudgetEntry extends BudgetEntryBase {
  @ManyToOne
  @JoinColumn(name = "project_id")
  private Project project;

  public ProjectBudgetEntry() {
  }

  public ProjectBudgetEntry(BigDecimal amount, String reason, BudgetEntryType entryType,
      User createdBy, Project project) {
    this.setAmount(amount);
    this.setReason(reason);
    this.setEntryType(entryType);
    this.setCreatedBy(createdBy);
    this.project = project;
  }

  public Project getProject() {
    return project;
  }

  public void setProject(Project project) {
    this.project = project;
  }
}
