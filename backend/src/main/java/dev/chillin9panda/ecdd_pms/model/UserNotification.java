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
 * UserNotification
 */
@Entity
@Table(name = "user_notifications")
public class UserNotification {
  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  @Column(name = "id")
  private UUID id;

  @ManyToOne
  @JoinColumn(name = "notification_id")
  private Notification notification;

  @ManyToOne
  @JoinColumn(name = "user_id")
  private User user;

  @Column(name = "is_read")
  private boolean isRead;

  @Column(name = "read_date")
  private LocalDateTime readDate;

  @Column(name = "created_date", nullable = false, updatable = false)
  private LocalDateTime createdDate;

  @PrePersist
  protected void onCreate() {
    this.createdDate = LocalDateTime.now();
    this.isRead = false;
  }

  public UUID getId() {
    return id;
  }

  public void setId(UUID id) {
    this.id = id;
  }

  public Notification getNotification() {
    return notification;
  }

  public void setNotification(Notification notification) {
    this.notification = notification;
  }

  public User getUser() {
    return user;
  }

  public void setUser(User user) {
    this.user = user;
  }

  public boolean isRead() {
    return isRead;
  }

  public void setRead(boolean isRead) {
    this.isRead = isRead;
  }

  public LocalDateTime getReadDate() {
    return readDate;
  }

  public void setReadDate(LocalDateTime readDate) {
    this.readDate = readDate;
  }

  public LocalDateTime getCreatedDate() {
    return createdDate;
  }
}
