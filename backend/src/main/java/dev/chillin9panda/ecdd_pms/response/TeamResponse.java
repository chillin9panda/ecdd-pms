package dev.chillin9panda.ecdd_pms.response;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * TeamResponse
 */
public class TeamResponse {
  public record Detail(UUID id, long memberCount, String name, LocalDateTime createdDate,
      List<Map<String, String>> createdBy, boolean isActive,
      List<Map<String, String>> leadBy) {
  }

  public record Minimal(UUID id, String name) {
  }

  public record Minimals(List<Minimal> teams) {
  }

  public record Team(UUID id, String name, LocalDateTime createdDate, boolean isActive) {
  }

  public record Teams(List<Team> teams, long totalElements, int totalPages) {
  }
}
