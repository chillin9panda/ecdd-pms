package dev.chillin9panda.ecdd_pms.service;

import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import dev.chillin9panda.ecdd_pms.exception.DuplicateEntryException;
import dev.chillin9panda.ecdd_pms.model.DisabilityType;
import dev.chillin9panda.ecdd_pms.repository.DisabilityTypeRepository;
import dev.chillin9panda.ecdd_pms.request.DisabilityTypeRequest;
import dev.chillin9panda.ecdd_pms.response.DisabilityTypeResponse;
import dev.chillin9panda.ecdd_pms.security.SecurityUtil;
import jakarta.persistence.EntityNotFoundException;

/**
 * DisabilityTypeService
 */
@Service
public class DisabilityTypeService {
  private final SecurityUtil securityUtil;
  private final DisabilityTypeRepository disabilityTypeRepository;

  public DisabilityTypeService(
      DisabilityTypeRepository disabilityTypeRepository,
      SecurityUtil securityUtil) {
    this.securityUtil = securityUtil;
    this.disabilityTypeRepository = disabilityTypeRepository;
  }

  public Map<String, String> createType(DisabilityTypeRequest.Create request) {
    if (disabilityTypeRepository.existsByNameAndIsDeleted(request.name(), false)) {
      throw new DuplicateEntryException(
          "Disability type with name " + request.name() + " already exists");
    }

    disabilityTypeRepository.save(
        new DisabilityType(
            request.name(),
            request.desctiption(),
            securityUtil.getLoggedInUser()));

    return Map.of("message", "Disability type created");
  }

  public Map<String, String> deleteType(UUID disabilityTypeId) {
    var disabilityType = disabilityTypeRepository.findByIdAndIsDeleted(disabilityTypeId, false)
        .orElseThrow(() -> new EntityNotFoundException("Disability type not found"));

    disabilityType.setDeleted(true);
    disabilityTypeRepository.save(disabilityType);

    return Map.of("message", "Disability type deleted");
  }

  public DisabilityTypeResponse.DisabilityTypes getDisabilityTypes(Pageable pageable) {
    var page = disabilityTypeRepository.findAllByIsDeleted(false, pageable);

    var disabilityTypes = page.map(
        dt -> new DisabilityTypeResponse.DisabilityType(
            dt.getId(),
            dt.getName(),
            dt.getDescription(),
            List.of(
                Map.of("id", dt.getCreatedBy().getId().toString()),
                Map.of("username", dt.getCreatedBy().getUsername())),
            dt.getCreatedDate()));

    return new DisabilityTypeResponse.DisabilityTypes(
        disabilityTypes.getContent(),
        disabilityTypes.getTotalElements(),
        disabilityTypes.getTotalPages());
  }

  public DisabilityTypeResponse.DisabilityTypesMinimal getDisabilityTypes() {
    var disabilityTypes = disabilityTypeRepository.findAllByIsDeleted(false);

    return new DisabilityTypeResponse.DisabilityTypesMinimal(
        disabilityTypes.stream()
            .map(
                dt -> new DisabilityTypeResponse.DisabilityTypeMinimal(
                    dt.getId(),
                    dt.getName()))
            .toList());
  }

}
