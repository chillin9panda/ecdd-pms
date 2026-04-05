package dev.chillin9panda.ecdd_pms.request;

import dev.chillin9panda.ecdd_pms.model.Project;
import dev.chillin9panda.ecdd_pms.model.ProjectStatus;

/**
 * ProjectStatusChangeLogRequest
 */
public class ProjectStatusChangeLogRequest {
  public record AddEntry(Project project, String reason, ProjectStatus changedFrom,
      ProjectStatus changedTo) {
  }

}
