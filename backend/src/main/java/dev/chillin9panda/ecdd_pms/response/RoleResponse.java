package dev.chillin9panda.ecdd_pms.response;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

/**
 * RoleResponse
 */
public class RoleResponse {
  public record Role(UUID id, String name, LocalDateTime createdDate) {
  }

  public record Roles(List<Role> roles) {
  }
}
