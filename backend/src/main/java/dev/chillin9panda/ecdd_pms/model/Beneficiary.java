package dev.chillin9panda.ecdd_pms.model;

import java.time.LocalDateTime;

import dev.chillin9panda.ecdd_pms.enums.Gender;
import dev.chillin9panda.ecdd_pms.model.BaseLookup.Person;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

/**
 * Beneficiary
 */
@Entity
@Table(name = "beneficiary")
public class Beneficiary extends Person {

  @ManyToOne
  @JoinColumn(name = "beneficiary_type_id")
  private BeneficiaryType beneficiaryType;

  public Beneficiary() {
  }

  public Beneficiary(
      String title,
      String firstName,
      String middleName,
      String lastName,
      Gender gender,
      String phoneNumber,
      String email,
      LocalDateTime dateOfBirth,
      String address,
      boolean isDisabled,
      BeneficiaryType beneficiaryType,
      User createdBy) {
    this.setTitle(title);
    this.setFirstName(firstName);
    this.setMiddleName(middleName);
    this.setLastName(lastName);
    this.setGender(gender);
    this.setPhoneNumber(phoneNumber);
    this.setEmail(email);
    this.setDateOfBirth(dateOfBirth);
    this.setAddress(address);
    this.setDisabled(isDisabled);
    this.setCreatedBy(createdBy);
    this.beneficiaryType = beneficiaryType;
  }

  public BeneficiaryType getBeneficiaryType() {
    return beneficiaryType;
  }

  public void setBeneficiaryType(BeneficiaryType beneficiaryType) {
    this.beneficiaryType = beneficiaryType;
  }
}
