package dev.chillin9panda.ecdd_pms.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import dev.chillin9panda.ecdd_pms.exception.DuplicateEntryException;
import dev.chillin9panda.ecdd_pms.model.EmployeeStatus;
import dev.chillin9panda.ecdd_pms.repository.EmployeeStatusRepository;
import dev.chillin9panda.ecdd_pms.request.EmployeeStatusRequest;
import dev.chillin9panda.ecdd_pms.response.EmployeeStatusResponse;
import dev.chillin9panda.ecdd_pms.security.SecurityUtil;
import jakarta.persistence.EntityNotFoundException;

/**
 * EmploymentStatus
 */
@Service
public class EmployeeStatusService {
  private final EmployeeStatusRepository employeeStatusRepository;
  private final SecurityUtil securityUtil;

  public EmployeeStatusService(
      EmployeeStatusRepository employeeStatusRepository,
      SecurityUtil securityUtil) {
    this.employeeStatusRepository = employeeStatusRepository;
    this.securityUtil = securityUtil;
  }

  public Map<String, String> create(EmployeeStatusRequest.Create request) {
    if (null == request.name()) {
      throw new IllegalArgumentException("Name must be provided");
    }

    if (employeeStatusRepository.existsByNameAndIsActive(request.name(), true)) {
      throw new DuplicateEntryException("Employee status " + request.name() + " already exists");
    }

    employeeStatusRepository.save(
        new EmployeeStatus(
            request.name(),
            request.description(),
            securityUtil.getLoggedInUser()));

    return Map.of("message", "Employee status created");
  }

  public Map<String, String> deleteStatus(UUID employeeStatusId) {
    var employeeStatus = employeeStatusRepository.findByIdAndIsActive(employeeStatusId, true)
        .orElseThrow(() -> new EntityNotFoundException("Employee status not found"));

    employeeStatus.setActive(false);
    employeeStatus.setDeactivatedDate(LocalDateTime.now());
    employeeStatus.setDeactivatedBy(securityUtil.getLoggedInUser());

    employeeStatusRepository.save(employeeStatus);

    return Map.of("message", "Employee status deleted");
  }

  public EmployeeStatusResponse.EmployeeStatuses getEmployeeStatuses(Pageable pageable) {
    var page = employeeStatusRepository.findByIsActive(true, pageable);
    var statuses = page.map(
        status -> new EmployeeStatusResponse.EmployeeStatus(
            status.getId(),
            status.getName(),
            status.getDescription(),
            status.getCreatedDate(),
            List.of(
                Map.of("userId", status.getCreatedBy().getId().toString()),
                Map.of("username", status.getCreatedBy().getUsername()))));

    return new EmployeeStatusResponse.EmployeeStatuses(
        statuses.getContent(),
        statuses.getTotalElements(),
        statuses.getTotalPages());
  }

}
