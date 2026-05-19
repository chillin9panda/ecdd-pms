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
 * ReportViewLog
 */
@Entity
@Table(name = "report_view_logs")
public class ReportViewLog {
  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  @Column(name = "id")
  private UUID id;

  @ManyToOne
  @JoinColumn(name = "report_id")
  private Report report;

  @ManyToOne
  @JoinColumn(name = "viewed_by_id")
  private User viewedBy;

  @Column(name = "viewed_date")
  private LocalDateTime viewedDate;

  @Column(name = "is_downloaded")
  private boolean isDownloaded;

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

  public User getViewedBy() {
    return viewedBy;
  }

  public void setViewedBy(User viewedBy) {
    this.viewedBy = viewedBy;
  }

  public LocalDateTime getViewedDate() {
    return viewedDate;
  }

  public void setViewedDate(LocalDateTime viewedDate) {
    this.viewedDate = viewedDate;
  }

  public boolean isDownloaded() {
    return isDownloaded;
  }

  public void setDownloaded(boolean isDownloaded) {
    this.isDownloaded = isDownloaded;
  }
}
