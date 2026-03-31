package dev.chillin9panda.ecdd_pms.request;

import java.util.List;
import java.util.UUID;

import dev.chillin9panda.ecdd_pms.enums.Gender;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.validation.constraints.NotNull;

/**
 * EmployeeRequest
 */
public class EmployeeRequest {
  public record Create(
      String title,
      @NotNull(message = "First name is required") String firstName,
      @NotNull(message = "Middle name is required") String middleName,
      @NotNull(message = "Last name is required") String lastName,
      @NotNull(message = "Gender is required") @Enumerated(EnumType.STRING) Gender gender,
      @NotNull(message = "Phone number is required") String phoneNumber,
      String email,
      String address,
      UUID employeeStatusId,
      UUID employmentTypeId,
      @NotNull(message = "Disability status is required") boolean isDisabled,
      List<UUID> disabilityTypeIds,
      boolean isUser) {
  }

  public record ChangeEmploymentType(UUID employmentTypeId, String reason) {
  }

  public record ChangeEmployeeStatus(UUID employeeStatusId, String reason) {
  }

  public record Update(
      UUID id,
      String title,
      String firstName,
      String middleName,
      String lastName,
      @Enumerated(EnumType.STRING) Gender gender,
      String phoneNumber,
      String email,
      String address,
      boolean isDisabled,
      UUID employeeStatusId,
      UUID employmentTypeId) {
  }

}
