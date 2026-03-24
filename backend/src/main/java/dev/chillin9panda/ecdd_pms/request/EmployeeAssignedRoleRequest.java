package dev.chillin9panda.ecdd_pms.request;

import java.util.UUID;

/**
 * EmployeeAssignedRoleRequest
 */
public class EmployeeAssignedRoleRequest {
  public record Assign(UUID employeeId, UUID employeeRoleId) {
  }

}
