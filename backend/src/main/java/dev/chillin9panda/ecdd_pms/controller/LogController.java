package dev.chillin9panda.ecdd_pms.controller;

import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import dev.chillin9panda.ecdd_pms.response.EmployeeStatusChangeLogResponse;
import dev.chillin9panda.ecdd_pms.response.EmploymentTypeChangeLogResponse;
import dev.chillin9panda.ecdd_pms.service.EmployeeStatusChangeLogService;
import dev.chillin9panda.ecdd_pms.service.EmploymentTypeChangeLogService;

/**
 * LogController
 */
@RestController
@RequestMapping("/api/logs")
public class LogController {
  private final EmploymentTypeChangeLogService employmentTypeChangeLogService;
  private final EmployeeStatusChangeLogService employeeStatusChangeLogService;

  public LogController(
      EmploymentTypeChangeLogService employmentTypeChangeLogService,
      EmployeeStatusChangeLogService employeeStatusChangeLogService) {
    this.employmentTypeChangeLogService = employmentTypeChangeLogService;
    this.employeeStatusChangeLogService = employeeStatusChangeLogService;
  }

  @GetMapping("/EmploymentTypes/{employeeId}")
  public EmploymentTypeChangeLogResponse.Logs getEmploymentTypeLogs(
      @PathVariable UUID employeeId,
      @PageableDefault(page = 0, size = 25, sort = "createdDate") Pageable pageable) {
    return employmentTypeChangeLogService.getLogsByEmployeeId(employeeId, pageable);
  }

  @GetMapping("/EmployeeStatuses/{employeeId}")
  public EmployeeStatusChangeLogResponse.Logs getEmployeeStatusLogs(
      @PathVariable UUID employeeId,
      @PageableDefault(page = 0, size = 25, sort = "createdDate") Pageable pageable) {
    return employeeStatusChangeLogService.getLogsByEmployeeId(employeeId, pageable);
  }
}
