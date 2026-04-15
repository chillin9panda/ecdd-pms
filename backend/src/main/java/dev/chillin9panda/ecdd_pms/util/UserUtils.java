package dev.chillin9panda.ecdd_pms.util;

import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Component;

import dev.chillin9panda.ecdd_pms.model.User;

/**
 * UserUtils
 */
@Component
public class UserUtils {
  /**
   * @param user
   * @return a List of map of user id and username
   */
  public List<Map<String, String>> getUserIdAndUsernameMapped(User user) {
    return List.of(
        Map.of("id", user.getId().toString()),
        Map.of("username", user.getUsername()));
  }
}
