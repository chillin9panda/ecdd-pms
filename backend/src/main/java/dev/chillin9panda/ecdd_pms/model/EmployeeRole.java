package dev.chillin9panda.ecdd_pms.model;

import dev.chillin9panda.ecdd_pms.model.BaseLookup.SuperRole;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

/**
 * EmployeeRole
 */
@Entity
@Table(name = "employee_roles")
public class EmployeeRole extends SuperRole {
  public EmployeeRole() {
  }

  public EmployeeRole(String name) {
    this.setName(name);
  }
}
