package dev.chillin9panda.ecdd_pms.util;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.context.ActiveProfiles;

import dev.chillin9panda.ecdd_pms.model.User;

@ActiveProfiles("test")
@DisplayName("User utils Tests")
class UserUtilsTest {

  private final UserUtils userUtils = new UserUtils();

  @Test
  @DisplayName("Should return a list of two maps with id and username")
  void getUserIdAndUsernameMapped_shouldReturnCorrectMaps() {
    var userId = UUID.randomUUID();
    var user = new User();
    user.setId(userId);
    user.setUsername("john_doe");

    List<Map<String, String>> result = userUtils.getUserIdAndUsernameMapped(user);

    assertNotNull(result);
    assertEquals(2, result.size());

    Map<String, String> firstMap = result.get(0);
    assertEquals(1, firstMap.size());
    assertTrue(firstMap.containsKey("id"));
    assertEquals(userId.toString(), firstMap.get("id"));

    Map<String, String> secondMap = result.get(1);
    assertEquals(1, secondMap.size());
    assertTrue(secondMap.containsKey("username"));
    assertEquals("john_doe", secondMap.get("username"));
  }

  @Test
  @DisplayName("Should throw NullPointerException when user is null")
  void getUserIdAndUsernameMapped_shouldThrowNPE_whenUserIsNull() {
    assertThrows(NullPointerException.class, () -> userUtils.getUserIdAndUsernameMapped(null));
  }
}
