package dev.chillin9panda.ecdd_pms.model;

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
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

/**
 * Notification
 */
@Entity
@Table(name = "notifications")
public class Notification {
  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  @Column(name = "id")
  private UUID id;

  @Column(name = "title")
  private String title;

  @Column(name = "message")
  private String message;

  @ManyToOne
  @JoinColumn(name = "notification_category_id")
  private NotificationCategory notificationCategory;

  @Enumerated(EnumType.STRING)
  @Column(name = "priority")
  private Priority priority;

  @Column(name = "link_url")
  private String linkUrl;

  @Column(name = "created_date", nullable = false, updatable = false)
  private LocalDateTime createdDate;

  public enum Priority {
    Low,
    Medium,
    High,
    Urgent,
  }

  @PrePersist
  protected void onCreate() {
    this.createdDate = LocalDateTime.now();
  }

  public UUID getId() {
    return id;
  }

  public void setId(UUID id) {
    this.id = id;
  }

  public String getTitle() {
    return title;
  }

  public void setTitle(String title) {
    this.title = title;
  }

  public String getMessage() {
    return message;
  }

  public void setMessage(String message) {
    this.message = message;
  }

  public NotificationCategory getNotificationCategory() {
    return notificationCategory;
  }

  public void setNotificationCategory(NotificationCategory notificationCategory) {
    this.notificationCategory = notificationCategory;
  }

  public Priority getPriority() {
    return priority;
  }

  public void setPriority(Priority priority) {
    this.priority = priority;
  }

  public String getLinkUrl() {
    return linkUrl;
  }

  public void setLinkUrl(String linkUrl) {
    this.linkUrl = linkUrl;
  }

  public LocalDateTime getCreatedDate() {
    return createdDate;
  }
}
