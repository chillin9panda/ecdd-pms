package dev.chillin9panda.ecdd_pms.model;

import java.time.LocalDateTime;
import java.util.UUID;

import dev.chillin9panda.ecdd_pms.enums.FileFormat;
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
 * ReportGenerationLog
 */
@Entity
@Table(name = "report_generation_logs")
public class ReportGenerationLog {
  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  @Column(name = "id")
  private UUID id;

  @ManyToOne
  @JoinColumn(name = "report_id")
  private Report report;

  @Column(name = "generated_date")
  private LocalDateTime generatedDate;

  @ManyToOne
  @JoinColumn(name = "generated_by_id")
  private User generatedBy;

  @Enumerated(EnumType.STRING)
  @Column(name = "generated_file_format")
  private FileFormat generatedFileFormat;

  @Column(name = "parameter")
  private String parameter;

  @Enumerated(EnumType.STRING)
  @Column(name = "status")
  private Status status;

  public enum Status {
    Success,
    Failed,
  }

  public UUID getId() {
    return id;
  }

  public void setId(UUID id) {
    this.id = id;
  }

  public Report getReport() {
    return report;
  }

  public void setReport(Report report) {
    this.report = report;
  }

  public LocalDateTime getGeneratedDate() {
    return generatedDate;
  }

  public void setGeneratedDate(LocalDateTime generatedDate) {
    this.generatedDate = generatedDate;
  }

  public User getGeneratedBy() {
    return generatedBy;
  }

  public void setGeneratedBy(User generatedBy) {
    this.generatedBy = generatedBy;
  }

  public FileFormat getGeneratedFileFormat() {
    return generatedFileFormat;
  }

  public void setGeneratedFileFormat(FileFormat generatedFileFormat) {
    this.generatedFileFormat = generatedFileFormat;
  }

  public String getParameter() {
    return parameter;
  }

  public void setParameter(String parameter) {
    this.parameter = parameter;
  }

  public Status getStatus() {
    return status;
  }

  public void setStatus(Status status) {
    this.status = status;
  }
}
