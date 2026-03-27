package dev.chillin9panda.ecdd_pms.service;

import java.util.Map;
import java.util.UUID;

import org.springframework.stereotype.Service;

import dev.chillin9panda.ecdd_pms.repository.RoleRepository;
import jakarta.persistence.EntityNotFoundException;

/**
 * RoleService
 */
@Service
public class RoleService {
  private final RoleRepository roleRepository;

  public RoleService(RoleRepository roleRepository) {
    this.roleRepository = roleRepository;
  }

  public Map<String, String> removeRole(UUID roleId) {
    var roleOpt = roleRepository.findByIdAndIsActive(roleId, true);

    if (roleOpt.isEmpty()) {
      throw new EntityNotFoundException("Role not found!");
    }

    var role = roleOpt.get();

    role.setActive(false);
    roleRepository.save(role);

    return Map.of("message", "Role removed.");
  }
}
