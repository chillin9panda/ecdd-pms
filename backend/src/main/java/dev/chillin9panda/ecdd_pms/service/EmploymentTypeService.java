package dev.chillin9panda.ecdd_pms.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import dev.chillin9panda.ecdd_pms.model.EmploymentType;
import dev.chillin9panda.ecdd_pms.repository.EmploymentTypeRepository;
import dev.chillin9panda.ecdd_pms.request.EmploymentTypeRequest;
import dev.chillin9panda.ecdd_pms.response.EmploymentTypeResponse;
import dev.chillin9panda.ecdd_pms.security.SecurityUtil;
import jakarta.persistence.EntityNotFoundException;

/**
 * EmploymentTypeService
 */
@Service
public class EmploymentTypeService {
  private final EmploymentTypeRepository employmentTypeRepository;
  private final SecurityUtil securityUtil;

  public EmploymentTypeService(
      EmploymentTypeRepository employmentTypeRepository,
      SecurityUtil securityUtil) {
    this.employmentTypeRepository = employmentTypeRepository;
    this.securityUtil = securityUtil;
  }

  public Map<String, String> create(EmploymentTypeRequest.Create request) {
    if (employmentTypeRepository.existsByNameAndIsActive(request.name(), true)) {
      throw new IllegalArgumentException("Employment type " + request.name() + " already exists");
    }

    employmentTypeRepository.save(
        new EmploymentType(
            request.name(),
            request.description(),
            securityUtil.getLoggedInUser()));

    return Map.of("message", "Employment type created.");
  }

  public Map<String, String> removeEmploymentType(UUID employmentTypeId) {
    var empType = employmentTypeRepository.findByIdAndIsActive(employmentTypeId, true)
        .orElseThrow(() -> new EntityNotFoundException("Employment type not found"));

    empType.setIsActive(false);
    empType.setDeactivatedBy(securityUtil.getLoggedInUser());
    empType.setDeactivatedDate(LocalDateTime.now());

    employmentTypeRepository.save(empType);

    return Map.of("message", "Employment type removed.");
  }

  public EmploymentTypeResponse.EmploymentTypes getEmploymentTypes(Pageable pageable) {
    var page = employmentTypeRepository.findByIsActive(true, pageable);
    var empTypes = page.map(
        empType -> new EmploymentTypeResponse.EmploymentType(
            empType.getId(),
            empType.getName(),
            empType.getDescription(),
            empType.getCreatedDate(),
            List.of(
                Map.of("userId", empType.getCreatedBy().getId().toString()),
                Map.of("username", empType.getCreatedBy().getUsername()))));

    return new EmploymentTypeResponse.EmploymentTypes(
        empTypes.getContent(),
        empTypes.getTotalElements(),
        empTypes.getTotalPages());
  }
}
