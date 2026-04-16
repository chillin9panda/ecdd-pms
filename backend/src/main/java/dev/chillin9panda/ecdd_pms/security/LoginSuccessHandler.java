package dev.chillin9panda.ecdd_pms.security;

import java.io.IOException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import dev.chillin9panda.ecdd_pms.repository.UserRepository;
import dev.chillin9panda.ecdd_pms.request.LoginAttemptRequest;
import dev.chillin9panda.ecdd_pms.service.LoginAttemptService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import tools.jackson.databind.ObjectMapper;

/**
 * LoginSuccessHandler
 */
@Component
public class LoginSuccessHandler implements AuthenticationSuccessHandler {
  private final UserRepository userRepository;
  private final PasswordEncoder passwordEncoder;
  private final LoginAttemptService loginAttemptService;

  public LoginSuccessHandler(
      UserRepository userRepository,
      PasswordEncoder passwordEncoder,
      LoginAttemptService loginAttemptService) {
    this.userRepository = userRepository;
    this.passwordEncoder = passwordEncoder;
    this.loginAttemptService = loginAttemptService;
  }

  @Value("${app.security.default-password}")
  private String defaultPassword;

  @Override
  public void onAuthenticationSuccess(
      HttpServletRequest request,
      HttpServletResponse response,
      Authentication authentication) throws IOException {

    List<String> roles = authentication.getAuthorities()
        .stream()
        .map(GrantedAuthority::getAuthority)
        .filter(r -> !r.equals("FACTOR_PASSWORD"))
        .toList();

    String username = authentication.getName();
    var user = userRepository.findByUsernameAndIsDeleted(username, false)
        .orElseThrow(() -> new UsernameNotFoundException("User doesn't exists."));

    boolean isDefaultPassword = passwordEncoder
        .matches(defaultPassword, user.getPassword());

    Map<String, Object> responseBody = new HashMap<>();
    responseBody.put("success", true);
    responseBody.put("roles", roles);
    responseBody.put("isDefaultPassword", isDefaultPassword);

    response.setContentType("application/json");
    response.setStatus(HttpStatus.OK.value());
    new ObjectMapper().writeValue(response.getWriter(), responseBody);

    loginAttemptService.addEntry(
        new LoginAttemptRequest.AddEntry(
            user,
            null,
            true,
            request));
  }
}
