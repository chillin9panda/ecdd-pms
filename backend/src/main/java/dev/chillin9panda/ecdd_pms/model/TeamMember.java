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
 * TeamMember
 */
@Entity
@Table(name = "team_members")
public class TeamMember {
  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  @Column(name = "id")
  private UUID id;

  @ManyToOne
  @JoinColumn(name = "employee_id")
  private Employee employee;

  @ManyToOne
  @JoinColumn(name = "team_id")
  private Team team;

  @Column(name = "is_leader")
  private boolean isLeader;

  @Column(name = "joined_date")
  private LocalDateTime joinedDate;

  @ManyToOne
  @JoinColumn(name = "added_by_id")
  private User addedBy;

  @Column(name = "is_removed")
  private boolean isRemoved;

  @Column(name = "removed_date")
  private LocalDateTime removedDate;

  @ManyToOne
  @JoinColumn(name = "removed_by_id")
  private User removedBy;

  public TeamMember() {
  }

  public TeamMember(Employee employee, Team team, boolean isLeader, User addedBy) {
    this.employee = employee;
    this.team = team;
    this.isLeader = isLeader;
    this.addedBy = addedBy;
  }

  @PrePersist
  protected void onCreate() {
    this.joinedDate = LocalDateTime.now();
    this.isRemoved = false;
  }

  public UUID getId() {
    return id;
  }

  public void setId(UUID id) {
    this.id = id;
  }

  public Employee getEmployee() {
    return employee;
  }

  public void setEmployee(Employee employee) {
    this.employee = employee;
  }

  public Team getTeam() {
    return team;
  }

  public void setTeam(Team team) {
    this.team = team;
  }

  public boolean isLeader() {
    return isLeader;
  }

  public void setLeader(boolean isLeader) {
    this.isLeader = isLeader;
  }

  public LocalDateTime getJoinedDate() {
    return joinedDate;
  }

  public User getAddedBy() {
    return addedBy;
  }

  public void setAddedBy(User addedBy) {
    this.addedBy = addedBy;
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
}
