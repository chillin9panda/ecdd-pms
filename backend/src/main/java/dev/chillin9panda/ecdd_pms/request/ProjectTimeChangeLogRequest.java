package dev.chillin9panda.ecdd_pms.request;

import java.time.LocalDateTime;

import dev.chillin9panda.ecdd_pms.model.Project;

/**
 * ProjectTimeChangeLogRequest
 */
public class ProjectTimeChangeLogRequest {
  public record AddEntry(Project project, String reason, String changed, LocalDateTime changedFrom,
      LocalDateTime changedTo) {
  }
}
