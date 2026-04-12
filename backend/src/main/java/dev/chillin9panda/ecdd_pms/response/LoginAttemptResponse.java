package dev.chillin9panda.ecdd_pms.response;

import java.time.LocalDateTime;
import java.util.List;

/**
 * LoginAttemptResponse
 */
public class LoginAttemptResponse {
  public record LoginAttempt(String inputIdentity, String ipAddress, boolean isSuccess,
      LocalDateTime attemptDate) {
  }

  public record LoginAttempts(List<LoginAttempt> loginAttempts, long totalElements, int totalPages) {
  }
}
