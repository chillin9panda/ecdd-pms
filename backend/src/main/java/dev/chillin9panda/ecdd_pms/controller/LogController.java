package dev.chillin9panda.ecdd_pms.controller;

import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import dev.chillin9panda.ecdd_pms.response.EmploymentTypeChangeLogResponse;
import dev.chillin9panda.ecdd_pms.service.EmploymentTypeChangeLogService;

/**
 * LogController
 */
@RestController
@RequestMapping("/api/logs")
public class LogController {
  private final EmploymentTypeChangeLogService employmentTypeChangeLogService;

  public LogController(EmploymentTypeChangeLogService employmentTypeChangeLogService) {
    this.employmentTypeChangeLogService = employmentTypeChangeLogService;
  }

  @GetMapping("/EmploymentTypes/{employeeId}")
  public EmploymentTypeChangeLogResponse.Logs getEmployeeLogs(
      @PathVariable UUID employeeId,
      @PageableDefault(page = 0, size = 25, sort = "createdDate") Pageable pageable) {
    return employmentTypeChangeLogService.getLogsByEmployeeId(employeeId, pageable);
  }
}
