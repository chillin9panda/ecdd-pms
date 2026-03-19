package dev.chillin9panda.ecdd_pms.service;

import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import dev.chillin9panda.ecdd_pms.model.EmployeeStatusChangeLog;
import dev.chillin9panda.ecdd_pms.repository.EmployeeStatusChangeLogRepository;
import dev.chillin9panda.ecdd_pms.request.EmployeeStatusChangeLogRequest;
import dev.chillin9panda.ecdd_pms.response.EmployeeStatusChangeLogResponse;
import dev.chillin9panda.ecdd_pms.security.SecurityUtil;

/**
 * EmployeeStatusChangeLog
 */
@Service
public class EmployeeStatusChangeLogService {
  private final EmployeeStatusChangeLogRepository employeeStatusChangeLogRepository;
  private final SecurityUtil securityUtil;

  public EmployeeStatusChangeLogService(
      EmployeeStatusChangeLogRepository employeeStatusChangeLogRepository,
      SecurityUtil securityUtil) {
    this.employeeStatusChangeLogRepository = employeeStatusChangeLogRepository;
    this.securityUtil = securityUtil;
  }

  public void AddEntry(EmployeeStatusChangeLogRequest.Create request) {
    employeeStatusChangeLogRepository.save(
        new EmployeeStatusChangeLog(
            request.employee(),
            request.reason(),
            request.changedFrom(),
            request.changedTo(),
            securityUtil.getLoggedInUser()));
  }

  public EmployeeStatusChangeLogResponse.Logs getLogsByEmployeeId(UUID employeeId, Pageable pageable) {
    var page = employeeStatusChangeLogRepository.findAllByEmployee_Id(employeeId, pageable);
    var logs = page.map(log -> new EmployeeStatusChangeLogResponse.Log(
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
    return new EmployeeStatusChangeLogResponse.Logs(
        logs.getContent(),
        logs.getTotalElements(),
        logs.getTotalPages());
  }

}
