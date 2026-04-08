package dev.chillin9panda.ecdd_pms.service;

import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import dev.chillin9panda.ecdd_pms.model.ProjectTimeChangeLog;
import dev.chillin9panda.ecdd_pms.repository.ProjectRepository;
import dev.chillin9panda.ecdd_pms.repository.ProjectTimeChangeLogRepository;
import dev.chillin9panda.ecdd_pms.request.ProjectTimeChangeLogRequest;
import dev.chillin9panda.ecdd_pms.response.ProjectTimeChangeLogResponse;
import dev.chillin9panda.ecdd_pms.util.SecurityUtil;
import jakarta.persistence.EntityNotFoundException;

/**
 * ProjectTimeChangeLogService
 */
@Service
public class ProjectTimeChangeLogService {
  private final ProjectTimeChangeLogRepository projectTimeChangeLogRepository;
  private final SecurityUtil securityUtil;
  private final ProjectRepository projectRepository;

  public ProjectTimeChangeLogService(
      ProjectTimeChangeLogRepository projectTimeChangeLogRepository,
      SecurityUtil securityUtil,
      ProjectRepository projectRepository) {
    this.projectTimeChangeLogRepository = projectTimeChangeLogRepository;
    this.securityUtil = securityUtil;
    this.projectRepository = projectRepository;
  }

  public void addEntry(ProjectTimeChangeLogRequest.AddEntry request) {
    projectTimeChangeLogRepository.save(
        new ProjectTimeChangeLog(
            request.project(),
            request.reason(),
            request.changed(),
            request.changedFrom(),
            request.changedTo(),
            securityUtil.getLoggedInUser()));
  }

  public ProjectTimeChangeLogResponse.Logs getLogs(UUID projectId, Pageable pageable) {
    var project = projectRepository.findByIdAndIsDeleted(projectId, false)
        .orElseThrow(() -> new EntityNotFoundException("Project not found"));

    var logs = projectTimeChangeLogRepository.findAllByProject(project, pageable)
        .map(l -> new ProjectTimeChangeLogResponse.Log(
            l.getReason(),
            l.getChanged(),
            l.getChangedFrom(),
            l.getChangedTo(),
            List.of(
                Map.of("id", l.getChangedBy().getId().toString()),
                Map.of("username", l.getChangedBy().getUsername()))));

    return new ProjectTimeChangeLogResponse.Logs(
        logs.getContent(),
        logs.getTotalElements(),
        logs.getTotalPages());
  }
}
