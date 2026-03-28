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
 * Devices
 */
@Entity
@Table(name = "devices")
public class Device {
  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  @Column(name = "id")
  private UUID id;

  @Column(name = "device_id")
  private String deviceId;

  @Column(name = "is_blocked")
  private boolean isBlocked;

  @Column(name = "last_used")
  private LocalDateTime lastUsed;

  public Device() {
  }

  public Device(
      String deviceId,
      boolean isBlocked,
      LocalDateTime lastUsed) {
    this.deviceId = deviceId;
    this.isBlocked = isBlocked;
    this.lastUsed = lastUsed;
  }

  @PrePersist
  protected void onCreate() {
    this.isBlocked = false;
  }

  public UUID getId() {
    return id;
  }

  public void setId(UUID id) {
    this.id = id;
  }

  public String getDeviceId() {
    return deviceId;
  }

  public void setDeviceId(String deviceId) {
    this.deviceId = deviceId;
  }

  public boolean isBlocked() {
    return isBlocked;
  }

  public void setBlocked(boolean isBlocked) {
    this.isBlocked = isBlocked;
  }

  public LocalDateTime getLastUsed() {
    return lastUsed;
  }

  public void setLastUsed(LocalDateTime lastUsed) {
    this.lastUsed = lastUsed;
  }
}
