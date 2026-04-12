package dev.chillin9panda.ecdd_pms.model;

import dev.chillin9panda.ecdd_pms.model.BaseLookup.BeneficiariesBase;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

/**
 * ProjectBeneficiary
 */
@Entity
@Table(name = "project_beneficiary")
public class ProjectBeneficiary extends BeneficiariesBase {
  @ManyToOne
  @JoinColumn(name = "project_id")
  private Project project;

  public Project getProject() {
    return project;
  }

  public void setProject(Project project) {
    this.project = project;
  }

  public ProjectBeneficiary() {
  }

  public ProjectBeneficiary(Beneficiary beneficiary, User assignedBy, Project project) {
    this.project = project;
    this.setBeneficiary(beneficiary);
    this.setAssignedBy(assignedBy);
  }
}
