package dev.chillin9panda.ecdd_pms.request;

import dev.chillin9panda.ecdd_pms.model.Employee;
import dev.chillin9panda.ecdd_pms.model.EmployeeStatus;

/**
 * EmployeeStatusChangeLogRequest
 */
public class EmployeeStatusChangeLogRequest {
  public record Create(
      Employee employee, String reason, EmployeeStatus changedFrom, EmployeeStatus changedTo) {
  }
}
