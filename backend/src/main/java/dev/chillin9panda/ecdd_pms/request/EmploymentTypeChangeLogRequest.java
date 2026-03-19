package dev.chillin9panda.ecdd_pms.request;

import dev.chillin9panda.ecdd_pms.model.Employee;
import dev.chillin9panda.ecdd_pms.model.EmploymentType;

/**
 * EmploymentTypeChangeLogRequest
 */
public class EmploymentTypeChangeLogRequest {
  public record Create(Employee employee, String reason, EmploymentType changedFrom,
      EmploymentType changedTo) {
  }
}
