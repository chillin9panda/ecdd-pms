package dev.chillin9panda.ecdd_pms.response;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

/**
 * FundSourceResponse
 */
public class FundSourceResponse {
  public record Source(UUID id, String name, String description, String phoneNumber, String email,
      LocalDateTime createdDate) {
  }

  public record Sources(List<Source> sources, long totalElements, int totalPages) {
  }

  public record SourceMinimal(UUID id, String name, String phoneNumber) {
  }

  public record SourcesMinimal(List<SourceMinimal> sourcesMinimal) {
  }
}
