package dev.chillin9panda.ecdd_pms.service;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import dev.chillin9panda.ecdd_pms.repository.AssignedRoleRepository;
import dev.chillin9panda.ecdd_pms.repository.RoleRepository;
import dev.chillin9panda.ecdd_pms.response.RoleResponse;
import jakarta.persistence.EntityNotFoundException;

/**
 * RoleService
 */
@Service
public class RoleService {
  private final RoleRepository roleRepository;
  private final AssignedRoleRepository assignedRoleRepository;

  public RoleService(
      RoleRepository roleRepository,
      AssignedRoleRepository assignedRoleRepository) {
    this.roleRepository = roleRepository;
    this.assignedRoleRepository = assignedRoleRepository;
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

  public RoleResponse.Roles getRoles() {
    return new RoleResponse.Roles(
        roleRepository.findAllByIsActive(true)
            .stream()
            .map(r -> new RoleResponse.Role(
                r.getId(),
                r.getName(),
                r.getCreatedDate()))
            .toList());
  }

  public RoleResponse.Roles getUnAssignedRoles(UUID userId) {
    Set<UUID> assignedRoleIds = assignedRoleRepository
        .findAllByUser_IdAndIsDeleted(userId, false)
        .stream()
        .map(ar -> ar.getRole().getId())
        .collect(Collectors.toSet());

    List<RoleResponse.Role> unassignedRoles = roleRepository.findAllByIsActive(true)
        .stream()
        .filter(role -> !assignedRoleIds.contains(role.getId()))
        .map(u -> new RoleResponse.Role(
            u.getId(),
            u.getName(),
            u.getCreatedDate()))
        .toList();

    return new RoleResponse.Roles(unassignedRoles);
  }
}
