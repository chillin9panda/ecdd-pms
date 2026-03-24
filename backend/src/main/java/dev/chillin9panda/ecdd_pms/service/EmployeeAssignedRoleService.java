package dev.chillin9panda.ecdd_pms.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import dev.chillin9panda.ecdd_pms.model.EmployeeAssignedRole;
import dev.chillin9panda.ecdd_pms.repository.EmployeeAssignedRoleRepository;
import dev.chillin9panda.ecdd_pms.repository.EmployeeRepository;
import dev.chillin9panda.ecdd_pms.repository.EmployeeRoleRepository;
import dev.chillin9panda.ecdd_pms.request.EmployeeAssignedRoleRequest;
import dev.chillin9panda.ecdd_pms.response.EmployeeAssignedRoleResponse;
import dev.chillin9panda.ecdd_pms.security.SecurityUtil;
import jakarta.persistence.EntityNotFoundException;

/**
 * EmployeeAssignedRoleService
 */
@Service
public class EmployeeAssignedRoleService {
  private final EmployeeRoleRepository employeeRoleRepository;
  private final EmployeeAssignedRoleRepository employeeAssignedRoleRepository;
  private final SecurityUtil securityUtil;
  private final EmployeeRepository employeeRepository;

  public EmployeeAssignedRoleService(
      EmployeeAssignedRoleRepository employeeAssignedRoleRepository,
      SecurityUtil securityUtil,
      EmployeeRoleRepository employeeRoleRepository,
      EmployeeRepository employeeRepository) {
    this.employeeRoleRepository = employeeRoleRepository;
    this.employeeAssignedRoleRepository = employeeAssignedRoleRepository;
    this.securityUtil = securityUtil;
    this.employeeRepository = employeeRepository;
  }

  public Map<String, String> assignRole(EmployeeAssignedRoleRequest.Assign request) {
    var employee = employeeRepository
        .findByIdAndIsDeleted(request.employeeId(), false)
        .orElseThrow(() -> new EntityNotFoundException("Employee not found"));

    var role = employeeRoleRepository
        .findByIdAndIsActive(request.employeeRoleId(), true)
        .orElseThrow(() -> new EntityNotFoundException("Employee role not found"));

    employeeAssignedRoleRepository.save(
        new EmployeeAssignedRole(
            employee,
            role,
            securityUtil.getLoggedInUser()));

    return Map.of("message", "Role assigned to employee");
  }

  public Map<String, String> revokeRole(UUID assignedRoleId) {
    var roleOpt = employeeAssignedRoleRepository
        .findByIdAndIsDeleted(assignedRoleId, false);

    if (roleOpt.isEmpty()) {
      throw new IllegalStateException("Record not found");
    }

    var role = roleOpt.get();
    role.setDeleted(true);
    role.setDeletedDate(LocalDateTime.now());
    role.setDeletedBy(securityUtil.getLoggedInUser());

    employeeAssignedRoleRepository.save(role);

    return Map.of("message", "Role revoked from employee");
  }

  public EmployeeAssignedRoleResponse.AssignedRoles getAssignedRoles(
      UUID employeeId, Pageable pageable) {
    var page = employeeAssignedRoleRepository
        .findByEmployee_IdAndIsDeleted(employeeId, false, pageable);

    var assignedRoles = page.map(
        ar -> new EmployeeAssignedRoleResponse.AssignedRole(
            ar.getId(),
            ar.getEmployee().getId(),
            List.of(
                Map.of(
                    "roleId", ar.getEmployeeRole().getId().toString()),
                Map.of("name", ar.getEmployeeRole().getName())),
            List.of(
                Map.of("userId", ar.getAssignedBy().getId().toString()),
                Map.of("username", ar.getAssignedBy().getUsername())),
            ar.getAssignedDate()));

    return new EmployeeAssignedRoleResponse.AssignedRoles(
        assignedRoles.getContent(),
        assignedRoles.getTotalElements(),
        assignedRoles.getTotalPages());
  }
}
