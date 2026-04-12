package dev.chillin9panda.ecdd_pms.response;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * BeneficiaryResponse
 */
public class BeneficiaryResponse {
  public record Detail(
      UUID id, String title, String firstName, String middleName, String lastName, String gender,
      String phoneNumber, String email, String address, boolean isDisabled, LocalDateTime dateOfBirth,
      LocalDateTime createdDate, List<Map<String, String>> beneficiaryType,
      List<Map<String, String>> createdBy, IndividualDisabilityResponse.GetDisabilities disabilities) {
  }

  public record Beneficiary(
      UUID id, String name, String phoneNumber, String email, LocalDateTime createdDate) {
  }

  public record Beneficairies(List<Beneficiary> employees, long totalElements, int totalPages) {
  }
}
