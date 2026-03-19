package dev.chillin9panda.ecdd_pms.request;

/**
 * EmploymentTypeRequest
 */
public class EmploymentTypeRequest {
  public record Create(String name, String description) {
  }
}
