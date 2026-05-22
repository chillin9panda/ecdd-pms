package dev.chillin9panda.ecdd_pms.service;

import java.time.LocalDateTime;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import dev.chillin9panda.ecdd_pms.model.LoginAttempt;
import dev.chillin9panda.ecdd_pms.model.User;
import dev.chillin9panda.ecdd_pms.repository.LoginAttemptRepository;
import dev.chillin9panda.ecdd_pms.repository.UserRepository;
import dev.chillin9panda.ecdd_pms.request.LoginAttemptRequest;
import dev.chillin9panda.ecdd_pms.response.LoginAttemptResponse;
import dev.chillin9panda.ecdd_pms.util.DeviceUtils;
import jakarta.persistence.EntityNotFoundException;

/**
 * LoginAttemptService
 */
@Service
public class LoginAttemptService {
  private final LoginAttemptRepository loginAttemptRepository;
  private final DeviceUtils deviceUtils;
  private final UserRepository userRepository;

  public LoginAttemptService(
      LoginAttemptRepository loginAttemptRepository,
      DeviceUtils deviceUtils,
      UserRepository userRepository) {
    this.loginAttemptRepository = loginAttemptRepository;
    this.deviceUtils = deviceUtils;
    this.userRepository = userRepository;
  }

  public void addEntry(LoginAttemptRequest.AddEntry request) {
    loginAttemptRepository.save(
        new LoginAttempt(
            request.user(),
            request.inputIdentity(),
            deviceUtils.getClientIpAddress(request.request()),
            request.isSuccess()));

    if (isAttemptMaxed(request.user())) {
      request.user().setBlocked(true);
      request.user().setBlockedDate(LocalDateTime.now());
      request.user().setBlockedBy(null);

      userRepository.save(request.user());
    }
  }

  @Value("${app.security.max-login-attempt}")
  private int maxAllowedLoginAttempt;

  public boolean isAttemptMaxed(User user) {
    var attempts = loginAttemptRepository.findByOrderByAttemptDateDesc(
        PageRequest.of(0, maxAllowedLoginAttempt));

    for (var attempt : attempts) {
      if (attempt.isSuccess()) {
        return false;
      }
    }
    return true;
  }

  public LoginAttemptResponse.LoginAttempts getUserLoginAttempts(UUID userId, Pageable pageable) {
    var user = userRepository.findByIdAndIsDeleted(userId, false)
        .orElseThrow(() -> new EntityNotFoundException("User not found"));

    var page = loginAttemptRepository.findByUser(user, pageable);

    var attempts = page.map(
        attempt -> new LoginAttemptResponse.LoginAttempt(
            attempt.getIpAddress(),
            attempt.isSuccess(),
            attempt.getAttemptDate()));

    return new LoginAttemptResponse.LoginAttempts(
        attempts.getContent(),
        attempts.getTotalElements(),
        attempts.getTotalPages());
  }

  public LoginAttemptResponse.LoginAttemptLogs getLoginAttempts(Pageable pageable) {
    var page = loginAttemptRepository.findAll(pageable);

    var attempts = page.map(
        attempt -> new LoginAttemptResponse.LoginAttemptLog(
            attempt.getUser() == null ? null
                : attempt.getUser().getUsername(),
            attempt.getIpAddress(),
            attempt.isSuccess(),
            attempt.getAttemptDate()));

    return new LoginAttemptResponse.LoginAttemptLogs(
        attempts.getContent(),
        attempts.getTotalElements(),
        attempts.getTotalPages());
  }

}
