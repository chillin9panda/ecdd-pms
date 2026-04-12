package dev.chillin9panda.ecdd_pms.model;

import java.time.LocalDateTime;

import dev.chillin9panda.ecdd_pms.enums.Gender;
import dev.chillin9panda.ecdd_pms.model.BaseLookup.Person;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

/**
 * Employee
 */
@Entity
@Table(name = "employees")
public class Employee extends Person {

  public Employee() {
  }

  public Employee(String title, String firstName, String middleName, String lastName, Gender gender,
      LocalDateTime dateOfBirth, String phoneNumber, String email, String address, boolean isDisabled, User createdBy) {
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
  }

}
