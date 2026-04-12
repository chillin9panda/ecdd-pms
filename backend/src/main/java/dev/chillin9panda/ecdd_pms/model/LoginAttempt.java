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
 * LoginAttempts
 */
@Entity
@Table(name = "login_attempts")
public class LoginAttempt {
  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  @Column(name = "id")
  private UUID id;

  @ManyToOne
  @JoinColumn(name = "device_id")
  private Device device;

  @ManyToOne
  @JoinColumn(name = "user_id", nullable = true)
  private User user;

  @Column(name = "input_identity")
  private String inputIdentity;// Username / email input

  @Column(name = "ip_address")
  private String ipAddress;

  @Column(name = "isSuccess")
  private boolean isSuccess;

  @Column(name = "attemptDate", nullable = false, updatable = false)
  private LocalDateTime attemptDate;

  public LoginAttempt() {
  }

  public LoginAttempt(
      Device device,
      User user,
      String inputIdentity,
      String ipAddress,
      boolean isSuccess) {
    this.device = device;
    this.user = user;
    this.inputIdentity = inputIdentity;
    this.ipAddress = ipAddress;
    this.isSuccess = isSuccess;
  }

  @PrePersist
  protected void onCreate() {
    this.attemptDate = LocalDateTime.now();
  }

  public UUID getId() {
    return id;
  }

  public void setId(UUID id) {
    this.id = id;
  }

  public Device getDevice() {
    return device;
  }

  public void setDevice(Device device) {
    this.device = device;
  }

  public User getUser() {
    return user;
  }

  public void setUser(User user) {
    this.user = user;
  }

  public String getInputIdentity() {
    return inputIdentity;
  }

  public void setInputIdentity(String inputIdentity) {
    this.inputIdentity = inputIdentity;
  }

  public String getIpAddress() {
    return ipAddress;
  }

  public void setIpAddress(String ipAddress) {
    this.ipAddress = ipAddress;
  }

  public boolean isSuccess() {
    return isSuccess;
  }

  public void setSuccess(boolean isSuccess) {
    this.isSuccess = isSuccess;
  }

  public LocalDateTime getAttemptDate() {
    return attemptDate;
  }
}
