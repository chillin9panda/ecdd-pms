package dev.chillin9panda.ecdd_pms.request;

import dev.chillin9panda.ecdd_pms.model.Employee;

/**
 * UserRequest
 */
public class UserRequest {
  public static record Create(Employee employee, String username) {
  }

  public static record ChangeUsername(String username) {
  }

  public static record ChangePassword(String currentPassword, String newPassword, String confirmPassword) {
  }

  public static record Block(String blockedBy, String blockReason) {
  }

}
