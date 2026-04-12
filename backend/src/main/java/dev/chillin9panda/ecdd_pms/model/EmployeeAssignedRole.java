package dev.chillin9panda.ecdd_pms.model;

import dev.chillin9panda.ecdd_pms.model.BaseLookup.SuperAssignedRole;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

/**
 * EmployeeAssignedRole
 */
@Entity
@Table(name = "employee_assigned_roles")
public class EmployeeAssignedRole extends SuperAssignedRole {

  @ManyToOne
  @JoinColumn(name = "employee_id")
  private Employee employee;

  @ManyToOne
  @JoinColumn(name = "role_id")
  private EmployeeRole employeeRole;

  public EmployeeAssignedRole() {
  }

  public EmployeeAssignedRole(Employee employee, EmployeeRole employeeRole, User assignedBy) {
    this.employee = employee;
    this.employeeRole = employeeRole;
    this.setAssignedBy(assignedBy);
  }

  public Employee getEmployee() {
    return employee;
  }

  public void setEmployee(Employee employee) {
    this.employee = employee;
  }

  public EmployeeRole getEmployeeRole() {
    return employeeRole;
  }

  public void setEmployeeRole(EmployeeRole employeeRole) {
    this.employeeRole = employeeRole;
  }
}
