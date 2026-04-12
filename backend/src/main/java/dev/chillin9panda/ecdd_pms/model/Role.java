package dev.chillin9panda.ecdd_pms.model;

import dev.chillin9panda.ecdd_pms.model.BaseLookup.SuperRole;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

/**
 * Roles
 */
@Entity
@Table(name = "roles")
public class Role extends SuperRole {
  public Role() {
  }

  public Role(String name) {
    this.setName(name);
  }
}
