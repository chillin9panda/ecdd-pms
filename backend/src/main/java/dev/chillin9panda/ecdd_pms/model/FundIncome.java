package dev.chillin9panda.ecdd_pms.model;

import java.math.BigDecimal;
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
 * Budget
 */
@Entity
@Table(name = "fund_incomes")
public class FundIncome {
  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  @Column(name = "id")
  private UUID id;

  @ManyToOne
  @JoinColumn(name = "source_id")
  private FundSource fundSource;

  @Column(name = "amount")
  private BigDecimal amount;

  @ManyToOne
  @JoinColumn(name = "currency_id")
  private Currency currency;

  @Column(name = "remark")
  private String remark;

  @Column(name = "received_date")
  private LocalDateTime recievedDate;

  @Column(name = "is_refunded")
  private boolean isRefunded;

  @ManyToOne
  @JoinColumn(name = "refund_processed_by_id")
  private User refundProcessedBy;

  @Column(name = "refund_date")
  private LocalDateTime refundDate;

  @Column(name = "created_date", updatable = false, nullable = false)
  private LocalDateTime createdDate;

  @ManyToOne
  @JoinColumn(name = "created_by_id")
  private User createdBy;

  @Column(name = "is_deleted")
  private boolean isDeleted;

  @ManyToOne
  @JoinColumn(name = "deleted_by_id")
  private User deletedBy;

  @Column(name = "deleted_date")
  private LocalDateTime deletedDate;

  public FundIncome() {
  }

  public FundIncome(
      FundSource fundSource,
      BigDecimal amount,
      Currency currency,
      String remark,
      LocalDateTime recievedDate,
      User createdBy) {
    this.fundSource = fundSource;
    this.amount = amount;
    this.currency = currency;
    this.remark = remark;
    this.recievedDate = recievedDate;
    this.createdBy = createdBy;
  }

  @PrePersist
  protected void onCreate() {
    this.createdDate = LocalDateTime.now();
    this.isDeleted = false;
    this.isRefunded = false;
  }

  public UUID getId() {
    return id;
  }

  public void setId(UUID id) {
    this.id = id;
  }

  public FundSource getFundSource() {
    return fundSource;
  }

  public void setFundSource(FundSource fundSource) {
    this.fundSource = fundSource;
  }

  public BigDecimal getAmount() {
    return amount;
  }

  public void setAmount(BigDecimal amount) {
    this.amount = amount;
  }

  public Currency getCurrency() {
    return currency;
  }

  public void setCurrency(Currency currency) {
    this.currency = currency;
  }

  public String getRemark() {
    return remark;
  }

  public void setRemark(String remark) {
    this.remark = remark;
  }

  public LocalDateTime getRecievedDate() {
    return recievedDate;
  }

  public void setRecievedDate(LocalDateTime recievedDate) {
    this.recievedDate = recievedDate;
  }

  public boolean isRefunded() {
    return isRefunded;
  }

  public void setRefunded(boolean isRefunded) {
    this.isRefunded = isRefunded;
  }

  public User getRefundProcessedBy() {
    return refundProcessedBy;
  }

  public void setRefundProcessedBy(User refundProcessedBy) {
    this.refundProcessedBy = refundProcessedBy;
  }

  public LocalDateTime getRefundDate() {
    return refundDate;
  }

  public void setRefundDate(LocalDateTime refundDate) {
    this.refundDate = refundDate;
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

  public boolean isDeleted() {
    return isDeleted;
  }

  public void setDeleted(boolean isDeleted) {
    this.isDeleted = isDeleted;
  }

  public User getDeletedBy() {
    return deletedBy;
  }

  public void setDeletedBy(User deletedBy) {
    this.deletedBy = deletedBy;
  }

  public LocalDateTime getDeletedDate() {
    return deletedDate;
  }

  public void setDeletedDate(LocalDateTime deletedDate) {
    this.deletedDate = deletedDate;
  }
}
