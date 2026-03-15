package dev.chillin9panda.ecdd_pms.model;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

/**
 * ProjectBudgetEntry
 */
@Entity
@Table(name = "project_budget_entry")
public class ProjectBudgetEntry {
  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  @Column(name = "id")
  private UUID id;

  @ManyToOne
  @JoinColumn(name = "project_budget_id")
  private ProjectBudget projectBudget;

  @Column(name = "amount")
  private BigDecimal amount;

  @Column(name = "reason")
  private String reason;

  @Enumerated(EnumType.STRING)
  @Column(name = "entry_type")
  private EntryType entryType;

  @Column(name = "created_date", updatable = false, nullable = false)
  private LocalDateTime createdDate;

  @ManyToOne
  @JoinColumn(name = "created_by_id")
  private User createdBy;

  @Column(name = "is_deleted")
  private boolean isDeleted;

  @Column(name = "deleted_date")
  private LocalDateTime deletedDate;

  @ManyToOne
  @JoinColumn(name = "deleted_by_id")
  private User deletedBy;

  public enum EntryType{
    Addition,
    Deduction,
  }

  task:uuid:fk->Tasks.id  

}
