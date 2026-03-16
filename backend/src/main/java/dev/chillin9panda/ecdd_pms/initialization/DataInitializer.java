package dev.chillin9panda.ecdd_pms.initialization;

import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import dev.chillin9panda.ecdd_pms.model.AssignedRole;
import dev.chillin9panda.ecdd_pms.model.Role;
import dev.chillin9panda.ecdd_pms.model.User;
import dev.chillin9panda.ecdd_pms.repository.AssignedRoleRepository;
import dev.chillin9panda.ecdd_pms.repository.RoleRepository;
import dev.chillin9panda.ecdd_pms.repository.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import jakarta.transaction.Transactional;

/**
 * DataInitializer
 */
@Service
public class DataInitializer implements ApplicationRunner {
  private final UserRepository userRepository;
  private final RoleRepository roleRepository;
  private final AssignedRoleRepository assignedRoleRepository;
  private final PasswordEncoder passwordEncoder;

  public DataInitializer(
      UserRepository userRepository,
      RoleRepository roleRepository,
      PasswordEncoder passwordEncoder,
      AssignedRoleRepository assignedRoleRepository) {
    this.userRepository = userRepository;
    this.roleRepository = roleRepository;
    this.assignedRoleRepository = assignedRoleRepository;
    this.passwordEncoder = passwordEncoder;
  }

  @Value("${app.security.default-username}")
  private String defaultUsername;

  @Value("${app.security.default-password}")
  private String defaultPassword;

  private List<String> roles = List.of(
      "Admin",
      "Project Manager",
      "Project Coordinator",
      "Project Officer",
      "Finance Officer",
      "Finance Manager",
      "M&E Officer");

  @Transactional
  @Override
  public void run(ApplicationArguments args) {
    initDefaultUser();
    initRoles();
    assignRoleToDefaultUser();
  }

  private void initDefaultUser() {
    if (userRepository.existsByUsername(defaultUsername))
      return;

    userRepository.save(
        new User(
            null,
            defaultUsername,
            passwordEncoder.encode(defaultPassword),
            null));
  }

  private void initRoles() {
    for (var role : roles) {
      if (roleRepository.existsByName(role))
        continue;

      roleRepository.save(
          new Role(role));
    }
  }

  private void assignRoleToDefaultUser() {
    String admin = "Admin";
    if (assignedRoleRepository
        .existsByIsDeletedAndUser_UsernameAndRole_name(
            false,
            defaultUsername,
            admin))
      return;

    var role = roleRepository.findByNameAndIsActive(admin, true)
        .orElseThrow(() -> new EntityNotFoundException("Role not found"));

    var user = userRepository.findByUsernameAndIsDeleted(defaultUsername, false)
        .orElseThrow(() -> new EntityNotFoundException("Default user not found"));

    assignedRoleRepository.save(new AssignedRole(
        user,
        role,
        null));
  }

}
