package dev.chillin9panda.ecdd_pms.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import dev.chillin9panda.ecdd_pms.model.User;
import dev.chillin9panda.ecdd_pms.repository.EmployeeRepository;
import dev.chillin9panda.ecdd_pms.repository.UserRepository;
import dev.chillin9panda.ecdd_pms.request.UserRequest;
import dev.chillin9panda.ecdd_pms.response.UserResponse;
import dev.chillin9panda.ecdd_pms.util.SecurityUtil;
import jakarta.persistence.EntityNotFoundException;

/**
 * UserService
 */
@Service
public class UserService {
  private final UserRepository userRepository;
  private final PasswordEncoder passwordEncoder;
  private final SecurityUtil securityUtil;
  private final EmployeeRepository employeeRepository;

  public UserService(
      UserRepository userRepository,
      PasswordEncoder passwordEncoder,
      SecurityUtil securityUtil,
      EmployeeRepository employeeRepository) {
    this.userRepository = userRepository;
    this.passwordEncoder = passwordEncoder;
    this.securityUtil = securityUtil;
    this.employeeRepository = employeeRepository;
  }

  @Value("${app.security.default-password}")
  private String defaultPassword;

  public void newUser(UUID employeeId) {
    var employee = employeeRepository.findByIdAndIsDeleted(employeeId, false)
        .orElseThrow(() -> new EntityNotFoundException("Employee not found"));

    var base = (employee.getFirstName() + employee.getLastName()).toLowerCase().replaceAll("\\s+", "");

    String username = generateUniqueUsername(base);

    userRepository.save(
        new User(
            employee,
            username,
            passwordEncoder.encode(defaultPassword),
            securityUtil.getLoggedInUser()));
  }

  private String generateUniqueUsername(String base) {
    List<User> existingUsers = userRepository.findByUsernameStartingWith(base);

    boolean baseExists = existingUsers.stream()
        .anyMatch(u -> u.getUsername().equals(base));

    if (!baseExists) {
      return base;
    }

    Set<Integer> takenNumbers = existingUsers.stream()
        .map(u -> u.getUsername().replace(base, ""))
        .filter(suffix -> suffix.matches("\\d+"))
        .map(Integer::parseInt)
        .collect(Collectors.toSet());

    int counter = 0;
    while (takenNumbers.contains(counter)) {
      counter++;
    }

    return base + counter;
  }

  public Map<String, String> createUser(UUID employeeId) {
    if (null == employeeId) {
      throw new IllegalArgumentException("Employee must be provided.");
    }

    newUser(employeeId);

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

  public Map<String, String> changePassword(UserRequest.ChangePassword request) {
    if (!request.newPassword().equals(request.confirmPassword())) {
      throw new IllegalArgumentException("Passwords don't match");
    }

    if (request.newPassword().equals(defaultPassword)) {
      throw new IllegalArgumentException("Passwords can't be default password");
    }

    var user = securityUtil.getLoggedInUser();
    if (null == user) {
      throw new IllegalStateException("User not logged in");
    }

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

  public void deleteUser(User user) {
    if (user.equals(securityUtil.getDefaultUser())) {
      throw new IllegalStateException("Cannot delete default user");
    }

    user.setDeleted(true);
    user.setDeletedDate(LocalDateTime.now());
    user.setDeletedBy(securityUtil.getLoggedInUser());
    userRepository.save(user);
  }

  public Map<String, String> deleteUserById(UUID userId) {
    var user = userRepository.findByIdAndIsDeleted(userId, false)
        .orElseThrow(() -> new EntityNotFoundException("User not found"));
    deleteUser(user);

    return Map.of("message", "User account deleted successfully");
  }

  public Map<String, String> toggleBlockUser(UserRequest.Block request, UUID userId) {
    var user = userRepository.findByIdAndIsDeleted(userId, false)
        .orElseThrow(() -> new EntityNotFoundException("User not found"));

    if (user.equals(securityUtil.getDefaultUser())) {
      throw new IllegalStateException("Cannot block default user");
    }

    var loggedInUserOpt = securityUtil.getLoggedInUserOpt();
    var blockedBy = loggedInUserOpt.isPresent() ? loggedInUserOpt.get() : null;

    String message;
    if (user.isBlocked()) {
      user.setBlocked(false);
      message = "User account unblocked successfully";

    } else {
      user.setBlocked(true);
      message = "User account blocked successfully";
    }

    user.setBlockReason(request.blockReason());
    user.setBlockedDate(LocalDateTime.now());
    user.setBlockedBy(blockedBy);
    userRepository.save(user);

    return Map.of("message", message);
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

  public UserResponse.Detail getLoggedInUserDetails() {
    return getUserDetails(securityUtil.getLoggedInUser().getId());
  }

  public UserResponse.Detail getUserDetails(UUID userId) {
    var user = userRepository.findByIdAndIsDeleted(userId, false)
        .orElseThrow(() -> new EntityNotFoundException("User not found"));

    return new UserResponse.Detail(
        user.getId(),
        null == user.getEmployee()
            ? null
            : List.of(
                Map.of("employeeId", user.getEmployee().getId().toString()),
                Map.of("name",
                    user.getEmployee().getTitle() + " " +
                        user.getEmployee().getFirstName() + " " +
                        user.getEmployee().getMiddleName() + " " +
                        user.getEmployee().getLastName())),
        user.getUsername(),
        user.isBlocked(),
        user.getBlockReason(),
        user.getCreatedDate(),
        null == user.getBlockedBy()
            ? null
            : List.of(
                Map.of("userId", user.getCreatedBy().getId().toString()),
                Map.of("username", user.getCreatedBy().getUsername())),
        user.getBlockedDate(),
        null == user.getBlockedBy()
            ? null
            : List.of(
                Map.of("userId", user.getBlockedBy().getId().toString()),
                Map.of("username", user.getBlockedBy().getUsername())));
  }

  public UserResponse.GetUsers getUsers(Pageable pageable) {
    var page = userRepository.findByIsDeleted(false, pageable);

    var users = page.map(user -> new UserResponse.User(
        user.getId(),
        null == user.getEmployee() ? null
            : user.getEmployee().getTitle() + " " +
                user.getEmployee().getFirstName() + " " +
                user.getEmployee().getMiddleName() + " " +
                user.getEmployee().getLastName(),
        user.getUsername(),
        user.isBlocked(),
        user.getCreatedDate()));

    return new UserResponse.GetUsers(
        users.getContent(),
        users.getTotalElements(),
        users.getTotalPages());
  }

}
