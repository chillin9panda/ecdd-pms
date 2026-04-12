package dev.chillin9panda.ecdd_pms.service;

import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import dev.chillin9panda.ecdd_pms.model.ProjectPriorityChangeLog;
import dev.chillin9panda.ecdd_pms.repository.ProjectPriorityChangeLogRepository;
import dev.chillin9panda.ecdd_pms.repository.ProjectRepository;
import dev.chillin9panda.ecdd_pms.request.ProjectPriorityChangeLogRequest;
import dev.chillin9panda.ecdd_pms.response.ProjectPriorityChangeLogResponse;
import dev.chillin9panda.ecdd_pms.util.SecurityUtil;
import jakarta.persistence.EntityNotFoundException;

/**
 * ProjectPriorityChangeLogService
 */
@Service
public class ProjectPriorityChangeLogService {
  private final ProjectPriorityChangeLogRepository projectPriorityChangeLogRepository;
  private final SecurityUtil securityUtil;
  private final ProjectRepository projectRepository;

  public ProjectPriorityChangeLogService(
      ProjectPriorityChangeLogRepository projectPriorityChangeLogRepository,
      SecurityUtil securityUtil,
      ProjectRepository projectRepository) {
    this.projectPriorityChangeLogRepository = projectPriorityChangeLogRepository;
    this.securityUtil = securityUtil;
    this.projectRepository = projectRepository;
  }

  public void addEntry(ProjectPriorityChangeLogRequest.AddEntry request) {
    projectPriorityChangeLogRepository.save(
        new ProjectPriorityChangeLog(
            request.project(),
            request.reason(),
            request.changedFrom(),
            request.changedTo(),
            securityUtil.getLoggedInUser()));
  }

  public ProjectPriorityChangeLogResponse.Logs getLogs(UUID projectId, Pageable pageable) {
    var project = projectRepository.findByIdAndIsDeleted(projectId, false)
        .orElseThrow(() -> new EntityNotFoundException("Project not found"));

    var logs = projectPriorityChangeLogRepository.findAllByProject(project, pageable)
        .map(l -> new ProjectPriorityChangeLogResponse.Log(
            l.getReason(),
            l.getChangedFrom().getName(),
            l.getChangedTo().getName(),
            List.of(
                Map.of("id", l.getChangedBy().getId().toString()),
                Map.of("username", l.getChangedBy().getUsername()))));

    return new ProjectPriorityChangeLogResponse.Logs(
        logs.getContent(),
        logs.getTotalElements(),
        logs.getTotalPages());
  }
}
