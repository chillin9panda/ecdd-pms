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
import jakarta.persistence.Table;

/**
 * DocumentType
 */
@Entity
@Table(name = "document_types")
public class DocumentType {
  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  @Column(name = "id")
  private UUID id;

  @Column(name = "name")
  private String name;

  @Column(name = "description")
  private String description;

  @Column(name = "is_active")
  private boolean isActive;

  @Column(name = "created_date", updatable = false, nullable = false)
  private LocalDateTime createdDate;

  @ManyToOne
  @JoinColumn(name = "created_by_id")
  private User createdBy;

  @Column(name = "updated_date")
  private LocalDateTime updatedDate;

  @ManyToOne
  @JoinColumn(name = "updated_by_id")
  private User updatedBy;
}
