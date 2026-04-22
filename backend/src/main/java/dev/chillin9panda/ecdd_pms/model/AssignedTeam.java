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
 * AssignedTeam
 */
@Entity
@Table(name = "assigned_teams")
public class AssignedTeam {
  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  @Column(name = "id")
  private UUID id;

  @ManyToOne
  @JoinColumn(name = "team_id")
  private Team team;

  @Column(name = "is_removed")
  private boolean isRemoved;

  @Column(name = "removed_date")
  private LocalDateTime removedDate;

  @ManyToOne
  @JoinColumn(name = "removed_by_id")
  private User removedBy;

  @Column(name = "assigned_date")
  private LocalDateTime assignedDate;

  @ManyToOne
  @JoinColumn(name = "assigned_by_id")
  private User assignedBy;

  @ManyToOne
  @JoinColumn(name = "project_id")
  private Project project;

  @ManyToOne
  @JoinColumn(name = "task_id")
  private Task task;

  public AssignedTeam() {
  }

  public AssignedTeam(Project project, Task task, Team team, User assignedBy) {
    this.task = task;
    this.project = project;
    this.team = team;
    this.assignedBy = assignedBy;
  }

  @PrePersist
  protected void onCreate() {
    this.assignedDate = LocalDateTime.now();
    this.isRemoved = false;
  }

  public UUID getId() {
    return id;
  }

  public void setId(UUID id) {
    this.id = id;
  }

  public Team getTeam() {
    return team;
  }

  public void setTeam(Team team) {
    this.team = team;
  }

  public boolean isRemoved() {
    return isRemoved;
  }

  public void setRemoved(boolean isRemoved) {
    this.isRemoved = isRemoved;
  }

  public LocalDateTime getRemovedDate() {
    return removedDate;
  }

  public void setRemovedDate(LocalDateTime removedDate) {
    this.removedDate = removedDate;
  }

  public User getRemovedBy() {
    return removedBy;
  }

  public void setRemovedBy(User removedBy) {
    this.removedBy = removedBy;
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

  public Project getProject() {
    return project;
  }

  public void setProject(Project project) {
    this.project = project;
  }

  public Task getTask() {
    return task;
  }

  public void setTask(Task task) {
    this.task = task;
  }
}
