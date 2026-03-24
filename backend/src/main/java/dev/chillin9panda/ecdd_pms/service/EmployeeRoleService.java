package dev.chillin9panda.ecdd_pms.service;

import java.util.Map;
import java.util.UUID;

import org.springframework.stereotype.Service;

import dev.chillin9panda.ecdd_pms.model.EmployeeRole;
import dev.chillin9panda.ecdd_pms.repository.EmployeeRoleRepository;
import jakarta.persistence.EntityNotFoundException;

/**
 * EmployeeRoleService
 */
@Service
public class EmployeeRoleService {
  private final EmployeeRoleRepository employeeRoleRepository;

  public EmployeeRoleService(EmployeeRoleRepository employeeRoleRepository) {
    this.employeeRoleRepository = employeeRoleRepository;
  }

  public Map<String, String> createRole(String name) {
    if (employeeRoleRepository.existsByNameAndIsActive(name, true)) {
      throw new IllegalArgumentException("Employee role already exists.");
    }

    employeeRoleRepository.save(new EmployeeRole(name));

    return Map.of("message", "Employee role created");
  }

  public Map<String, String> removeRole(UUID id) {
    var roleOpt = employeeRoleRepository.findByIdAndIsActive(id, true);
    if (roleOpt.isEmpty()) {
      throw new EntityNotFoundException("Employee role not found.");
    }

    var role = roleOpt.get();
    role.setActive(false);

    return Map.of("message", "Employee role removed");
  }
}
