package dev.chillin9panda.ecdd_pms.response;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * EmployeeResponse
 */
public class EmployeeResponse {
  public record Detail(
      UUID id, String title, String firstName, String middleName, String lastName, String gender,
      String phoneNumber, String email, String address, boolean isDisabled, LocalDateTime createdDate,
      List<Map<String, String>> createdBy, IndividualDisabilityResponse.GetDisabilities disabilities) {
  }

  public record Employee(
      UUID id, String name, String phoneNumber, String email, LocalDateTime createdDate) {
  }

  public record Employees(List<Employee> employees, long totalElements, int totalPages) {
  }

  public record EmployeeMinimal(
      UUID id, String name, String phoneNumber) {
  }

  public record EmployeesMinimal(List<EmployeeMinimal> employees) {
  }
}
