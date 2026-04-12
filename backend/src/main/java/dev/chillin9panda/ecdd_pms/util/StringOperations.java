package dev.chillin9panda.ecdd_pms.util;

import org.springframework.stereotype.Component;

import dev.chillin9panda.ecdd_pms.model.Beneficiary;
import dev.chillin9panda.ecdd_pms.model.Employee;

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

  public String contructNameFromObject(Object obj) {
    return switch (obj) {
      case null -> "-";
      case Employee emp -> constructName(emp.getTitle(), emp.getFirstName(), emp.getMiddleName(), emp.getLastName());
      case Beneficiary ben -> constructName(ben.getTitle(), ben.getFirstName(), ben.getMiddleName(), ben.getLastName());
      default -> "";
    };
  }
}
