package dev.chillin9panda.ecdd_pms.security;

import java.util.Optional;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import dev.chillin9panda.ecdd_pms.model.User;
import dev.chillin9panda.ecdd_pms.repository.UserRepository;
import jakarta.persistence.EntityNotFoundException;

/**
 * SecurityUtil
 */
@Deprecated(forRemoval = true)
@Component
public class SecurityUtil {
  private final UserRepository userRepository;

  @Deprecated(forRemoval = true)
  public SecurityUtil(UserRepository userRepository) {
    this.userRepository = userRepository;
  }

  @Value("app.security.default-username")
  private String defaultUsername;

  @Deprecated(forRemoval = true)
  public User getLoggedInUser() {
    Authentication auth = SecurityContextHolder.getContext().getAuthentication();
    if (null == auth || !auth.isAuthenticated() || auth instanceof AnonymousAuthenticationToken) {
      throw new IllegalStateException("User not logged-in.");
    }

    return userRepository.findByUsernameAndIsDeleted(auth.getName(), false)
        .orElseThrow(() -> new EntityNotFoundException("User not found."));
  }

  @Deprecated(forRemoval = true)
  public Optional<User> getLoggedInUserOpt() {
    Authentication auth = SecurityContextHolder.getContext().getAuthentication();
    if (null == auth || !auth.isAuthenticated() || auth instanceof AnonymousAuthenticationToken) {
      throw new IllegalStateException("User not logged-in.");
    }

    return userRepository.findByUsernameAndIsDeleted(auth.getName(), false);
  }

  @Deprecated(forRemoval = true)
  public User getDefaultUser() {
    return userRepository.findByUsernameAndIsDeleted(defaultUsername, false)
        .orElseThrow(() -> new EntityNotFoundException("User not found."));
  }
}
