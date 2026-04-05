package dev.chillin9panda.ecdd_pms.model;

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

  public Project getProject() {
    return project;
  }

  public void setProject(Project project) {
    this.project = project;
  }
}
