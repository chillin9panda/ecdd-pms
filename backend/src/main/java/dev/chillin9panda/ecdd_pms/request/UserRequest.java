package dev.chillin9panda.ecdd_pms.request;

import java.util.UUID;

/**
 * UserRequest
 */
public class UserRequest {
  public static record Create(UUID employeeId, String username) {
  }

  public static record ChangeUsername(String username) {
  }

  public static record ChangePassword(String currentPassword, String newPassword, String confirmPassword) {
  }

  public static record Block(String blockedBy, String blockReason) {
  }
}
