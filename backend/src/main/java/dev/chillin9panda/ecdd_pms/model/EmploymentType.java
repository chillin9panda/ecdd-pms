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
 * EmploymentType
 */
@Entity
@Table(name = "employment_types")
public class EmploymentType {
  @Id
  @Column(name = "id")
  @GeneratedValue(strategy = GenerationType.UUID)
  private UUID id;

  @Column(name = "name")
  private String name;

  @Column(name = "description")
  private String description;

  @Column(name = "is_active")
  private boolean isActive;

  @Column(name = "created_date", nullable = false, updatable = false)
  private LocalDateTime createdDate;

  @ManyToOne
  @JoinColumn(name = "created_by_id")
  private User createdBy;

  @ManyToOne
  @JoinColumn(name = "deactivated_by_id")
  private User deactivatedBy;

  @Column(name = "deactivated_date")
  private LocalDateTime deactivatedDate;

  public EmploymentType() {
  }

  public EmploymentType(String name, String description, User createdBy) {
    this.name = name;
    this.description = description;
    this.createdBy = createdBy;
  }

  @PrePersist
  protected void onCreate() {
    this.createdDate = LocalDateTime.now();
    this.isActive = true;
  }

  public UUID getId() {
    return id;
  }

  public void setId(UUID id) {
    this.id = id;
  }

  public String getName() {
    return name;
  }

  public void setName(String name) {
    this.name = name;
  }

  public String getDescription() {
    return description;
  }

  public void setDescription(String description) {
    this.description = description;
  }

  public boolean getIsActive() {
    return isActive;
  }

  public void setIsActive(boolean isActive) {
    this.isActive = isActive;
  }

  public LocalDateTime getCreatedDate() {
    return createdDate;
  }

  public User getCreatedBy() {
    return createdBy;
  }

  public void setCreatedBy(User createdBy) {
    this.createdBy = createdBy;
  }

  public User getDeactivatedBy() {
    return deactivatedBy;
  }

  public void setDeactivatedBy(User deactivatedBy) {
    this.deactivatedBy = deactivatedBy;
  }

  public LocalDateTime getDeactivatedDate() {
    return deactivatedDate;
  }

  public void setDeactivatedDate(LocalDateTime deactivatedDate) {
    this.deactivatedDate = deactivatedDate;
  }
}
