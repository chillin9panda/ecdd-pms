package dev.chillin9panda.ecdd_pms.request;

/**
 * ReportRequest
 */
public class ReportRequest {
  public record ProjectReport(String projectId, String format) {
  }
}
