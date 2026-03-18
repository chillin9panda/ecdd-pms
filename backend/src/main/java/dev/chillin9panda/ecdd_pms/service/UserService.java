package dev.chillin9panda.ecdd_pms.service;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import dev.chillin9panda.ecdd_pms.model.User;
import dev.chillin9panda.ecdd_pms.repository.UserRepository;
import dev.chillin9panda.ecdd_pms.request.UserRequest;
import dev.chillin9panda.ecdd_pms.security.SecurityUtil;
import jakarta.persistence.EntityNotFoundException;

/**
 * UserService
 */
@Service
public class UserService {
  private final UserRepository userRepository;
  private final PasswordEncoder passwordEncoder;
  private final SecurityUtil securityUtil;

  public UserService(
      UserRepository userRepository,
      PasswordEncoder passwordEncoder,
      SecurityUtil securityUtil) {
    this.userRepository = userRepository;
    this.passwordEncoder = passwordEncoder;
    this.securityUtil = securityUtil;
  }

  @Value("${app.security.default-password}")
  private String defaultPassword;

  public Map<String, String> createUser(UserRequest.Create request) {
    if (null == request.username()) {
      throw new IllegalArgumentException("Username must be provided.");
    }

    userRepository.save(
        new User(
            request.employee(),
            request.username(),
            passwordEncoder.encode(defaultPassword),
            securityUtil.getLoggedInUser()));

    return Map.of("message", "User created succussfully");
  }

  public Map<String, String> changeUsername(UUID userId, UserRequest.ChangeUsername request) {
    if (securityUtil.getLoggedInUser().equals(securityUtil.getDefaultUser())) {
      throw new IllegalStateException("Default user is not allowed to change username");
    }

    if (userRepository.existsByUsername(request.username())) {
      throw new IllegalArgumentException("Username taken");
    }

    var user = userRepository.findByIdAndIsDeleted(userId, false)
        .orElseThrow(() -> new EntityNotFoundException("User not found"));

    user.setUsername(request.username());

    return Map.of("message", "Username changed");
  }

  public Map<String, String> changePassword(UUID userId, UserRequest.ChangePassword request) {
    if (!request.newPassword().equals(request.confirmPassword())) {
      throw new IllegalArgumentException("Passwords don't match");
    }

    if (request.newPassword().equals(defaultPassword)) {
      throw new IllegalArgumentException("Passwords can't be default password");
    }

    var user = userRepository.findByIdAndIsDeleted(userId, false)
        .orElseThrow(() -> new EntityNotFoundException("User not found"));

    if (!passwordEncoder.matches(request.currentPassword(), user.getPassword())) {
      throw new IllegalArgumentException("Current password is incorrect");
    }

    if (passwordEncoder.matches(request.newPassword(), user.getPassword())) {
      throw new IllegalArgumentException("Old password can't be new password");
    }

    user.setPassword(passwordEncoder.encode(request.newPassword()));
    userRepository.save(user);

    return Map.of("message", "Password changed successfully.");
  }

  public Map<String, String> deleteUser(UUID userId) {
    var user = userRepository.findByIdAndIsDeleted(userId, false)
        .orElseThrow(() -> new EntityNotFoundException("User not found"));

    user.setDeleted(true);
    user.setDeletedDate(LocalDateTime.now());
    userRepository.save(user);

    return Map.of("message", "User account deleted successfully");
  }

  public Map<String, String> blockUser(UserRequest.Block request, UUID userId) {
    var user = userRepository.findByIdAndIsDeleted(userId, false)
        .orElseThrow(() -> new EntityNotFoundException("User not found"));

    var blockedBy = userRepository.findByIdAndIsDeleted(UUID.fromString(request.blockedBy()), false);
    if (blockedBy.isPresent()) {
      user.setBlockedBy(blockedBy.get());
    }

    user.setBlocked(true);
    user.setBlockReason(request.blockReason());
    user.setBlockedDate(LocalDateTime.now());
    userRepository.save(user);

    return Map.of("message", "User account blocked successfully");
  }

  public Map<String, String> changeDefaultPassword(UserRequest.ChangePassword request) {

    if (!request.newPassword().equals(request.confirmPassword())) {
      throw new IllegalArgumentException("Passwords don't match.");
    }

    if (request.newPassword().equals(defaultPassword)) {
      throw new IllegalArgumentException("Password must be diffrent from default password.");
    }

    var user = securityUtil.getLoggedInUser();

    if (!passwordEncoder.matches(defaultPassword, user.getPassword())) {
      throw new IllegalStateException("User password is not default.");
    }

    user.setPassword(passwordEncoder.encode(request.newPassword()));
    userRepository.save(user);

    return Map.of("message", "Password changed.");
  }

  public Map<String, String> resetPassword(UUID userId) {
    var user = userRepository.findByIdAndIsDeleted(userId, false)
        .orElseThrow(() -> new EntityNotFoundException("User not found."));

    if (passwordEncoder.matches(defaultPassword, user.getPassword())) {
      throw new IllegalStateException("Password already set to default.");
    }

    user.setPassword(passwordEncoder.encode(defaultPassword));
    userRepository.save(user);

    return Map.of("message", "Password reseted to default.");
  }
}
