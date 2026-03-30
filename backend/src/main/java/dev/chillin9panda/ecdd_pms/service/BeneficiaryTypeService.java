package dev.chillin9panda.ecdd_pms.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import dev.chillin9panda.ecdd_pms.model.BeneficiaryType;
import dev.chillin9panda.ecdd_pms.repository.BeneficiaryRepository;
import dev.chillin9panda.ecdd_pms.repository.BeneficiaryTypeRepository;
import dev.chillin9panda.ecdd_pms.request.BeneficiaryTypeRequest;
import dev.chillin9panda.ecdd_pms.response.BeneficiaryTypeResponse;
import dev.chillin9panda.ecdd_pms.security.SecurityUtil;
import jakarta.persistence.EntityNotFoundException;

/**
 * BeneficiaryTypeService
 */
@Service
public class BeneficiaryTypeService {
  private final BeneficiaryTypeRepository beneficiaryTypeRepository;
  private final SecurityUtil securityUtil;

  public BeneficiaryTypeService(
      SecurityUtil securityUtil,
      BeneficiaryTypeRepository beneficiaryTypeRepository) {
    this.beneficiaryTypeRepository = beneficiaryTypeRepository;
    this.securityUtil = securityUtil;
  }

  public Map<String, String> createType(BeneficiaryTypeRequest.Create request) {
    if (beneficiaryTypeRepository.existsByNameAndIsDeleted(request.name(), false)) {
      throw new IllegalStateException("Beneficiary type " + request.name() + " already exists.");
    }

    beneficiaryTypeRepository.save(
        new BeneficiaryType(
            request.name(),
            request.category(),
            request.description(),
            securityUtil.getLoggedInUser()));

    return Map.of("message", "Beneficiary type created.");
  }

  public Map<String, String> deleteType(UUID beneficiaryTypeId) {
    var bType = beneficiaryTypeRepository.findByIdAndIsDeleted(beneficiaryTypeId, false)
        .orElseThrow(() -> new EntityNotFoundException("Beneficiary type not found"));

    bType.setDeleted(true);
    bType.setDeletedDate(LocalDateTime.now());
    bType.setDeletedBy(securityUtil.getLoggedInUser());
    beneficiaryTypeRepository.save(bType);

    return Map.of("message", "Beneficiary type deleted");
  }

  public BeneficiaryTypeResponse.BeneficiaryTypes getBeneficiaryTypes(Pageable pageable) {
    var page = beneficiaryTypeRepository.findByIsDeleted(false, pageable);

    var bTypes = page.map(
        bt -> new BeneficiaryTypeResponse.BeneficiaryType(
            bt.getId(),
            bt.getName(),
            bt.getCategory(),
            bt.getDescription(),
            List.of(
                Map.of("id", bt.getCreatedBy().getId().toString()),
                Map.of("username", bt.getCreatedBy().getUsername())),
            bt.getCreatedDate()));

    return new BeneficiaryTypeResponse.BeneficiaryTypes(
        bTypes.getContent(),
        bTypes.getTotalElements(),
        bTypes.getTotalPages());
  }

  public BeneficiaryTypeResponse.BeneficiaryTypesMinimal getBeneficiaryTypes() {
    var bTypes = beneficiaryTypeRepository.findAllByIsDeleted(false);

    var bTypesMin = bTypes.stream()
        .map(bt -> new BeneficiaryTypeResponse.BeneficiaryTypeMinimal(
            bt.getId(),
            bt.getName()))
        .toList();

    return new BeneficiaryTypeResponse.BeneficiaryTypesMinimal(bTypesMin);
  }

}
