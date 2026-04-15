package dev.chillin9panda.ecdd_pms.request;

import dev.chillin9panda.ecdd_pms.model.User;
import jakarta.servlet.http.HttpServletRequest;

/**
 * LoginAttemptRequest
 */
public class LoginAttemptRequest {
  public record AddEntry(User user, String inputIdentity, boolean isSuccess,
      HttpServletRequest request) {
  }
}
