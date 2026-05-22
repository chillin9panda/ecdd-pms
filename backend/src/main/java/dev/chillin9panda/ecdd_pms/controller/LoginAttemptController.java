package dev.chillin9panda.ecdd_pms.controller;

import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import dev.chillin9panda.ecdd_pms.response.LoginAttemptResponse;
import dev.chillin9panda.ecdd_pms.service.LoginAttemptService;

/**
 * LoginAttemptController
 */
@RestController
@RequestMapping("/api/security")
public class LoginAttemptController {
  private final LoginAttemptService loginAttemptService;

  public LoginAttemptController(LoginAttemptService loginAttemptService) {
    this.loginAttemptService = loginAttemptService;
  }

  @GetMapping("/login-attempt/{userId}")
  public LoginAttemptResponse.LoginAttempts getUserLoginAttempts(
      @PathVariable UUID userId,
      @PageableDefault(page = 0, size = 25, sort = "attemptDate") Pageable pageable) {
    return loginAttemptService.getUserLoginAttempts(userId, pageable);
  }

  @GetMapping("/login-attempts")
  public LoginAttemptResponse.LoginAttemptLogs getLoginAttempts(
      @PageableDefault(page = 0, size = 25, sort = "attemptDate") Pageable pageable) {
    return loginAttemptService.getLoginAttempts(pageable);
  }
}
