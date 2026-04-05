package dev.chillin9panda.ecdd_pms.model;

import dev.chillin9panda.ecdd_pms.model.BaseLookup.SuperAssignedRole;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

/**
 * AssignedRoles
 */
@Entity
@Table(name = "assigned_roles")
public class AssignedRole extends SuperAssignedRole {

  @ManyToOne
  @JoinColumn(name = "user_id")
  private User user;

  @ManyToOne
  @JoinColumn(name = "role_id")
  private Role role;

  public AssignedRole() {
  }

  public AssignedRole(User user, Role role, User assignedBy) {
    this.user = user;
    this.role = role;
    this.setAssignedBy(assignedBy);
  }

  public User getUser() {
    return user;
  }

  public void setUser(User user) {
    this.user = user;
  }

  public Role getRole() {
    return role;
  }

  public void setRole(Role role) {
    this.role = role;
  }
}
