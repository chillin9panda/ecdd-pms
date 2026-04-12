package dev.chillin9panda.ecdd_pms.request;

import java.util.UUID;

/**
 * ProjectAssignedTypeRequest
 */
public class ProjectAssignedTypeRequest {
  public record Assign(UUID projectId, UUID projectTypeId) {
  }
}
