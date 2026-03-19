package dev.chillin9panda.ecdd_pms.service;

import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import dev.chillin9panda.ecdd_pms.model.EmploymentTypeChangeLog;
import dev.chillin9panda.ecdd_pms.repository.EmploymentTypeChangeLogRepository;
import dev.chillin9panda.ecdd_pms.request.EmploymentTypeChangeLogRequest;
import dev.chillin9panda.ecdd_pms.response.EmploymentTypeChangeLogResponse;
import dev.chillin9panda.ecdd_pms.security.SecurityUtil;

/**
 * EmploymentTypeChangeLogService
 */
@Service
public class EmploymentTypeChangeLogService {
  private final EmploymentTypeChangeLogRepository employmentTypeChangeLogRepository;
  private final SecurityUtil securityUtil;

  public EmploymentTypeChangeLogService(
      EmploymentTypeChangeLogRepository employmentTypeChangeLogRepository,
      SecurityUtil securityUtil) {
    this.employmentTypeChangeLogRepository = employmentTypeChangeLogRepository;
    this.securityUtil = securityUtil;
  }

  public void AddEntry(EmploymentTypeChangeLogRequest.Create request) {
    employmentTypeChangeLogRepository.save(
        new EmploymentTypeChangeLog(
            request.employee(),
            request.reason(),
            request.changedFrom(),
            request.changedTo(),
            securityUtil.getLoggedInUser()));
  }

  public EmploymentTypeChangeLogResponse.Logs getLogsByEmployeeId(UUID employeeId, Pageable pageable) {
    var page = employmentTypeChangeLogRepository.findAllByEmployee_Id(employeeId, pageable);
    var logs = page.map(log -> new EmploymentTypeChangeLogResponse.Log(
        log.getId(),
        log.getEmployee().getTitle() + " " +
            log.getEmployee().getFirstName() + " " +
            log.getEmployee().getMiddleName() + " " +
            log.getEmployee().getLastName(),
        log.getReason(),
        log.getChangedFrom().getName(),
        log.getChangedTo().getName(),
        log.getChangedDate(),
        List.of(
            Map.of("userId", log.getChangedBy().getId().toString()),
            Map.of("username", log.getChangedBy().getUsername()))));
    return new EmploymentTypeChangeLogResponse.Logs(
        logs.getContent(),
        logs.getTotalElements(),
        logs.getTotalPages());
  }
}
