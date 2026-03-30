package dev.chillin9panda.ecdd_pms.service;

import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.stereotype.Service;

import dev.chillin9panda.ecdd_pms.model.Beneficiary;
import dev.chillin9panda.ecdd_pms.model.Employee;
import dev.chillin9panda.ecdd_pms.repository.IndividualDisabilityRepository;
import dev.chillin9panda.ecdd_pms.response.IndividualDisabilityResponse;
import dev.chillin9panda.ecdd_pms.security.SecurityUtil;
import jakarta.persistence.EntityNotFoundException;

/**
 * IndividualDisabilityService
 */
@Service
public class IndividualDisabilityService {
  private final IndividualDisabilityRepository individualDisabilityRepository;
  private final SecurityUtil securityUtil;

  public IndividualDisabilityService(
      IndividualDisabilityRepository individualDisabilityRepository,
      SecurityUtil securityUtil) {
    this.individualDisabilityRepository = individualDisabilityRepository;
    this.securityUtil = securityUtil;
  }

  public void assignDisability() {
  }

  public Map<String, String> removeDisability(UUID individualDisabilityId) {
    var individualDisability = individualDisabilityRepository
        .findByIdAndIsDeleted(individualDisabilityId, false)
        .orElseThrow(() -> new EntityNotFoundException("Disability not found"));

    individualDisability.setDeleted(true);
    individualDisabilityRepository.save(individualDisability);

    return Map.of("message", "Individual disability deleted");
  }

  public IndividualDisabilityResponse.GetDisabilities getDisabilities(
      Employee employee, Beneficiary beneficiary) {
    if (null == employee && null == beneficiary) {
      throw new IllegalStateException("Employee or Beneficiary is required");
    }

    var inDisabilityList = null == employee
        ? individualDisabilityRepository.findAllByBeneficiaryAndIsDeleted(beneficiary, false)
        : individualDisabilityRepository.findAllByEmployeeAndIsDeleted(employee, false);

    var inDisability = inDisabilityList.stream()
        .map(i -> new IndividualDisabilityResponse.GetDisability(
            i.getId(),
            Map.of("name", i.getDisabilityType().getName()),
            i.getCreatedDate(),
            List.of(
                Map.of("id", i.getCreatedBy().getId().toString()),
                Map.of("username", i.getCreatedBy().getUsername()))))
        .toList();

    return new IndividualDisabilityResponse.GetDisabilities(inDisability);
  }

}
