package dev.chillin9panda.ecdd_pms.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import dev.chillin9panda.ecdd_pms.model.AssignedRole;
import dev.chillin9panda.ecdd_pms.model.Role;
import dev.chillin9panda.ecdd_pms.model.User;
import dev.chillin9panda.ecdd_pms.repository.AssignedRoleRepository;
import dev.chillin9panda.ecdd_pms.repository.RoleRepository;
import dev.chillin9panda.ecdd_pms.repository.UserRepository;
import dev.chillin9panda.ecdd_pms.request.AssignedRoleRequest;
import dev.chillin9panda.ecdd_pms.response.AssignedRoleResponse;
import dev.chillin9panda.ecdd_pms.util.SecurityUtil;
import jakarta.persistence.EntityNotFoundException;
import jakarta.transaction.Transactional;

/**
 * AssignedRoleService
 */
@Service
public class AssignedRoleService {
  private final AssignedRoleRepository assignedRoleRepository;
  private final RoleRepository roleRepository;
  private final SecurityUtil securityUtil;
  private final UserRepository userRepository;

  public AssignedRoleService(
      AssignedRoleRepository assignedRoleRepository,
      RoleRepository roleRepository, SecurityUtil securityUtil, UserRepository userRepository) {
    this.assignedRoleRepository = assignedRoleRepository;
    this.roleRepository = roleRepository;
    this.securityUtil = securityUtil;
    this.userRepository = userRepository;
  }

  /**
   * helper function for assigning roles
   */
  private boolean assignRoleToUser(User user, Role role) {
    if (null == user || null == role) {
      return false;
    }

    try {
      assignedRoleRepository.save(
          new AssignedRole(
              user,
              role,
              securityUtil.getLoggedInUser()));

      return true;
    } catch (Exception e) {
      return false;
    }
  }

  @Deprecated(forRemoval = true)
  public Map<String, String> assignRole(UUID userId, AssignedRoleRequest.AssignRole request) {
    var user = userRepository.findByIdAndIsDeleted(userId, false)
        .orElseThrow(() -> new EntityNotFoundException("User not found"));

    var role = roleRepository.findByIdAndIsActive(request.roleId(), true)
        .orElseThrow(() -> new EntityNotFoundException("Role not found"));

    if (assignedRoleRepository.existsByUserAndRoleAndIsDeleted(user, role, false)) {
      throw new IllegalStateException("User already has this role");
    }

    if (!assignRoleToUser(user, role)) {
      throw new IllegalStateException("Failed to assign role to user");
    }

    return Map.of("message", "Role assigned successfully");
  }

  @Transactional
  public Map<String, String> assignRoles(UUID userId, AssignedRoleRequest.AssignRoles request) {
    var user = userRepository.findByIdAndIsDeleted(userId, false)
        .orElseThrow(() -> new EntityNotFoundException("User not found"));

    List<Role> roles = new ArrayList<>();

    for (var roleId : request.roleIds()) {
      var roleOpt = roleRepository.findByIdAndIsActive(roleId, true);

      if (roleOpt.isPresent()
          && !assignedRoleRepository.existsByUserAndRoleAndIsDeleted(
              user, roleOpt.get(), false)) {
        roles.add(roleOpt.get());
      }
    }

    if (roles.isEmpty()) {
      throw new IllegalArgumentException("No roles found");
    }

    for (var role : roles) {
      assignRoleToUser(user, role);
    }

    return Map.of("message", "Roles assigned to user successfully");
  }

  public Map<String, String> revokeRole(AssignedRoleRequest.RevokeRole request) {
    var user = userRepository.findByIdAndIsDeleted(request.userId(), false)
        .orElseThrow(() -> new EntityNotFoundException("User not found"));

    var role = roleRepository.findByIdAndIsActive(request.roleId(), true)
        .orElseThrow(() -> new EntityNotFoundException("Role not found"));

    if (user.equals(securityUtil.getDefaultUser())
        && role.equals(roleRepository.findByNameAndIsActive("Admin", true).get())) {
      throw new IllegalStateException("Cannot remove Admin role from default user");
    }

    var assignedRoleOpt = assignedRoleRepository.findByUserAndRoleAndIsDeleted(user, role, false);
    if (assignedRoleOpt.isEmpty()) {
      throw new IllegalStateException("User does not have the specified role to be removed");
    }

    var assignedRole = assignedRoleOpt.get();
    assignedRole.setDeleted(true);
    assignedRole.setDeletedBy(securityUtil.getLoggedInUser());
    assignedRole.setDeletedDate(LocalDateTime.now());
    assignedRoleRepository.save(assignedRole);

    return Map.of("message", "Role revoke successfully");
  }

  public AssignedRoleResponse.AssignedRoles getAssignedRoles(UUID userId, Pageable pageable) {
    var user = userRepository.findByIdAndIsDeleted(userId, false)
        .orElseThrow(() -> new EntityNotFoundException("User not found"));

    var page = assignedRoleRepository.findByUserAndIsDeleted(user, false, pageable);

    var roles = page.map(
        ar -> new AssignedRoleResponse.AssignedRole(
            ar.getId(),
            List.of(
                Map.of("id", ar.getUser().getId().toString()),
                null != ar.getUser().getEmployee() ? Map.of(
                    "name", ar.getUser().getEmployee().getTitle() + " " +
                        ar.getUser().getEmployee().getFirstName() + " " +
                        ar.getUser().getEmployee().getMiddleName() + " " +
                        ar.getUser().getEmployee().getLastName())
                    : Map.of("name", ar.getUser().getUsername())),
            List.of(
                Map.of("id", ar.getRole().getId().toString()),
                Map.of("name", ar.getRole().getName())),
            null == ar.getAssignedBy()
                ? null
                : List.of(
                    Map.of("id", ar.getAssignedBy().getId().toString()),
                    Map.of("username", ar.getAssignedBy().getUsername())),
            ar.getAssignedDate()));

    return new AssignedRoleResponse.AssignedRoles(
        roles.getContent(),
        roles.getTotalElements(),
        roles.getTotalPages());
  }

}
