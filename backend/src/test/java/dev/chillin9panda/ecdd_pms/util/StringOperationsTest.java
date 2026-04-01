package dev.chillin9panda.ecdd_pms.util;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

/**
 * StringOperationsTest
 */
@DisplayName("String Operation Tests")
class StringOperationsTest {
  private StringOperations stringOperations;

  @BeforeEach
  void setUp() {
    stringOperations = new StringOperations();
  }

  @ParameterizedTest
  @DisplayName("Should handle various name combinations and null/empty/whitespace inputs")
  @CsvSource({
      "Dr., John, Michael, Doe, Dr. John Michael Doe",
      "Mr., John, , Smith, Mr. John Smith",
      "Mrs., , , Johnson, Mrs. Johnson",
      ", Sarah, , Connor, Sarah Connor",
      "Prof., , Alan, Turing, Prof. Alan Turing",
      "Dr., , , , Dr.",
      ", , , , ''",
      "Ms., Jane, Ann, , Ms. Jane Ann",
      "Mr., John, A., Smith Jr., Mr. John A. Smith Jr.",
      " , John,  , Doe, John Doe",
      "null, John, null, Doe, John Doe"
  })
  void constructName_WithVariousCombinations_ShouldReturnExpected(
      String title, String firstName, String middleName, String lastName, String expected) {

    title = "null".equals(title) ? null : title;
    middleName = "null".equals(middleName) ? null : middleName;

    String result = stringOperations.constructName(title, firstName, middleName, lastName);

    if (expected.equals("''")) {
      assertEquals("", result);
    } else {
      assertEquals(expected, result);
    }
  }

  @Test
  @DisplayName("Should trim leading/trailing spaces and normalize multiple spaces")
  void constructName_ShouldTrimAndNormalizeSpaces() {
    String result = stringOperations.constructName("  Dr.  ", "  John  ", "  Michael  ", "  Doe  ");

    assertEquals("Dr. John Michael Doe", result);
    assertFalse(result.contains("  "));
    assertFalse(result.startsWith(" "));
    assertFalse(result.endsWith(" "));
  }

  @Test
  @DisplayName("Should preserve intentional internal spaces")
  void constructName_WithInternalSpaces_ShouldPreserveInternalSpaces() {
    String result = stringOperations.constructName("Dr.", "John", "Michael David", "Van Der Doe");

    assertEquals("Dr. John Michael David Van Der Doe", result);
  }
}
