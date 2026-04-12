package dev.chillin9panda.ecdd_pms.request;

import java.util.UUID;

import dev.chillin9panda.ecdd_pms.model.TaskDependency.DependencyType;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.validation.constraints.NotNull;

/**
 * TaskDependencyRequest
 */
public class TaskDependencyRequest {
  public record AddDependency(
      @NotNull(message = "Precdecessor task is required") UUID predecessorTaskId,
      @NotNull(message = "Successor task is required") UUID successorTaskId,
      @NotNull(message = "Dependency type is required") @Enumerated(EnumType.STRING) DependencyType dependencyType) {
  }

}
