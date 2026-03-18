package dev.chillin9panda.ecdd_pms.controller;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

import dev.chillin9panda.ecdd_pms.model.AssignedRole;
import dev.chillin9panda.ecdd_pms.repository.AssignedRoleRepository;
import dev.chillin9panda.ecdd_pms.repository.UserRepository;

@Controller
public class AuthController {
  private final PasswordEncoder passwordEncoder;
  private final UserRepository userRepository;
  private final AssignedRoleRepository assignedRoleRepository;

  public AuthController(
      PasswordEncoder passwordEncoder,
      AssignedRoleRepository assignedRoleRepository,
      UserRepository userRepository) {
    this.passwordEncoder = passwordEncoder;
    this.userRepository = userRepository;
    this.assignedRoleRepository = assignedRoleRepository;
  }

  @Value("${app.security.default-password}")
  private String defaultPassword;

  @GetMapping("/api/session")
  public ResponseEntity<?> checkSession() {

    Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

    if (authentication == null || !authentication.isAuthenticated()) {
      return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Not authenticated");
    }

    String username = authentication.getName();
    var optionalUser = userRepository
        .findByUsernameAndIsDeleted(username, false);

    if (optionalUser.isEmpty()) {
      return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
          .body("User not found");
    }

    var user = optionalUser.get();

    boolean isDefaultPassword = passwordEncoder
        .matches(defaultPassword, user.getPassword());

    List<AssignedRole> assignedRoles = assignedRoleRepository
        .findAllByUser_IdAndIsDeleted(user.getId(), false);
    List<GrantedAuthority> authorities = assignedRoles.stream()
        .map(usr -> (GrantedAuthority) new SimpleGrantedAuthority(usr.getRole().getName()))
        .toList();
    List<String> roles = authorities.stream()
        .map(GrantedAuthority::getAuthority)
        .toList();

    Map<String, Object> sessionInfo = new HashMap<>();
    sessionInfo.put("username", username);
    sessionInfo.put("roles", roles);
    sessionInfo.put("isDefaultPassword", isDefaultPassword);

    return ResponseEntity.ok(sessionInfo);
  }
}
