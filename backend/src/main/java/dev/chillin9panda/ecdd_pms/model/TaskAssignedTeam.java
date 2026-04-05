package dev.chillin9panda.ecdd_pms.model;

import dev.chillin9panda.ecdd_pms.model.BaseLookup.AssignedTeam;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

/**
 * TaskAssignedTeam
 */
@Entity
@Table(name = "task_assigned_teams")
public class TaskAssignedTeam extends AssignedTeam {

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
