package dev.chillin9panda.ecdd_pms.response;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

/**
 * ReportRequest
 */
public class ReportResponse {

  public record Report(UUID id, String name, LocalDateTime createdDate, boolean isApproved, String fileType) {
  }

  public record Reports(List<Report> reports, long totalElements, int totalPages) {
  }

}
