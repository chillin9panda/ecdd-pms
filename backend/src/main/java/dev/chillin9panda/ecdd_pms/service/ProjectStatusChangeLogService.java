package dev.chillin9panda.ecdd_pms.service;

import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import dev.chillin9panda.ecdd_pms.model.ProjectStatusChangeLog;
import dev.chillin9panda.ecdd_pms.repository.ProjectRepository;
import dev.chillin9panda.ecdd_pms.repository.ProjectStatusChangeLogRepository;
import dev.chillin9panda.ecdd_pms.request.ProjectStatusChangeLogRequest;
import dev.chillin9panda.ecdd_pms.response.ProjectStatusChangeLogResponse;
import dev.chillin9panda.ecdd_pms.util.SecurityUtil;
import jakarta.persistence.EntityNotFoundException;

/**
 * ProjectStatusChangeLogService
 */
@Service
public class ProjectStatusChangeLogService {
  private final ProjectStatusChangeLogRepository projectStatusChangeLogRepository;
  private final SecurityUtil securityUtil;
  private final ProjectRepository projectRepository;

  public ProjectStatusChangeLogService(
      ProjectStatusChangeLogRepository projectStatusChangeLogRepository,
      SecurityUtil securityUtil,
      ProjectRepository projectRepository) {
    this.projectStatusChangeLogRepository = projectStatusChangeLogRepository;
    this.securityUtil = securityUtil;
    this.projectRepository = projectRepository;
  }

  public void AddEntry(ProjectStatusChangeLogRequest.AddEntry request) {
    projectStatusChangeLogRepository.save(
        new ProjectStatusChangeLog(
            request.project(),
            request.reason(),
            request.changedFrom(),
            request.changedTo(),
            securityUtil.getLoggedInUser()));
  }

  public ProjectStatusChangeLogResponse.Logs getChangeLogs(UUID projectId, Pageable pageable) {
    var project = projectRepository.findByIdAndIsDeleted(projectId, false)
        .orElseThrow(() -> new EntityNotFoundException("Project not found"));

    var logs = projectStatusChangeLogRepository.findAllByProject(project, pageable)
        .map(l -> new ProjectStatusChangeLogResponse.Log(
            l.getReason(),
            l.getChangedFrom().getName(),
            l.getChangedTo().getName(),
            List.of(
                Map.of("id", l.getChangedBy().getId().toString()),
                Map.of("username", l.getChangedBy().getUsername()))));

    return new ProjectStatusChangeLogResponse.Logs(
        logs.getContent(),
        logs.getTotalElements(),
        logs.getTotalPages());
  }
}
