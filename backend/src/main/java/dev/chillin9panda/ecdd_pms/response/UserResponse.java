package dev.chillin9panda.ecdd_pms.response;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * UserResponse
 */
public class UserResponse {
  public record Detail(UUID id, List<Map<String, String>> employee, String username, boolean isBlocked,
      String blockReason, LocalDateTime createdDate, List<Map<String, String>> createdBy,
      LocalDateTime blockedDate, List<Map<String, String>> blockedBy) {
  }

  public record User(UUID id, String employeeName, String username, boolean isBlocked,
      LocalDateTime createdDate) {
  }

  public record GetUsers(List<User> users, long totalElements, int totalPages) {
  }
}
