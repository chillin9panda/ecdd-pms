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
 * ProjectTypeAssignment
 */
@Entity
@Table(name = "project_assigned_types")
public class ProjectAssignedType {
  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  @Column(name = "id")
  private UUID id;

  @ManyToOne
  @JoinColumn(name = "project_id")
  private Project project;

  @ManyToOne
  @JoinColumn(name = "project_type_id")
  private ProjectType projectType;

  @Column(name = "is_removed")
  private boolean isRemoved;

  @Column(name = "removed_date")
  private LocalDateTime removedDate;

  @ManyToOne
  @JoinColumn(name = "removed_by_id")
  private User removedBy;

  @Column(name = "assigned_date", nullable = false, updatable = false)
  private LocalDateTime assignedDate;

  @ManyToOne
  @JoinColumn(name = "assigned_by_id")
  private User assignedBy;

  public ProjectAssignedType() {
  }

  public ProjectAssignedType(Project project, ProjectType projectType, User assignedBy) {
    this.project = project;
    this.projectType = projectType;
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

  public Project getProject() {
    return project;
  }

  public void setProject(Project project) {
    this.project = project;
  }

  public ProjectType getProjectType() {
    return projectType;
  }

  public void setProjectType(ProjectType projectType) {
    this.projectType = projectType;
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
}
