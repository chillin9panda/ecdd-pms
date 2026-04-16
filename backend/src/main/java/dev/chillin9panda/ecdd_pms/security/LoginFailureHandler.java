package dev.chillin9panda.ecdd_pms.security;

import java.io.IOException;
import java.util.HashMap;
import java.util.Map;

import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.authentication.AuthenticationFailureHandler;
import org.springframework.stereotype.Component;

import dev.chillin9panda.ecdd_pms.request.LoginAttemptRequest;
import dev.chillin9panda.ecdd_pms.service.LoginAttemptService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import tools.jackson.databind.ObjectMapper;

/**
 * LoginFailureHandler
 */
@Component
public class LoginFailureHandler implements AuthenticationFailureHandler {
  private final LoginAttemptService loginAttemptService;

  public LoginFailureHandler(LoginAttemptService loginAttemptService) {
    this.loginAttemptService = loginAttemptService;
  }

  @Override
  public void onAuthenticationFailure(HttpServletRequest request,
      HttpServletResponse response,
      AuthenticationException exception)
      throws IOException {
    Map<String, Object> errorBody = new HashMap<>();

    errorBody.put("message", "Invalid username or password");
    response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
    response.setContentType("application/json");
    new ObjectMapper().writeValue(response.getWriter(), errorBody);

    // TODO: get username, find by username and pass that user and inputstring
    loginAttemptService.addEntry(
        new LoginAttemptRequest.AddEntry(
            null,
            null,
            false,
            request));
  }
}
