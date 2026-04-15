package dev.chillin9panda.ecdd_pms.request;

import dev.chillin9panda.ecdd_pms.model.Project;
import dev.chillin9panda.ecdd_pms.model.ProjectPriority;

/**
 * ProjectPriorityChangeLogRequest
 */
public class ProjectPriorityChangeLogRequest {
  public record AddEntry(Project project, String reason, ProjectPriority changedFrom,
      ProjectPriority changedTo) {
  }
}
