package dev.chillin9panda.ecdd_pms.model;

import dev.chillin9panda.ecdd_pms.model.BaseLookup.AssignedTeam;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

/**
 * ProjectAssignedTeam
 */
@Entity
@Table(name = "project_assigned_teams")
public class ProjectAssignedTeam extends AssignedTeam {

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
