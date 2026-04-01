package dev.chillin9panda.ecdd_pms.util;

import org.springframework.stereotype.Component;

/**
 * StringOperations
 */
@Component
public class StringOperations {
  public String constructName(String title, String firstName, String middleName, String lastName) {
    return String.join(" ",
        title != null ? title : "",
        firstName != null ? firstName : "",
        middleName != null ? middleName : "",
        lastName != null ? lastName : "").trim().replaceAll("\\s+", " ");
  }
}
