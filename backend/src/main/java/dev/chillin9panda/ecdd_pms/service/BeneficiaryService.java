package dev.chillin9panda.ecdd_pms.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import dev.chillin9panda.ecdd_pms.enums.Gender;
import dev.chillin9panda.ecdd_pms.model.Beneficiary;
import dev.chillin9panda.ecdd_pms.model.DisabilityType;
import dev.chillin9panda.ecdd_pms.model.IndividualDisability;
import dev.chillin9panda.ecdd_pms.repository.BeneficiaryRepository;
import dev.chillin9panda.ecdd_pms.repository.BeneficiaryTypeRepository;
import dev.chillin9panda.ecdd_pms.repository.DisabilityTypeRepository;
import dev.chillin9panda.ecdd_pms.repository.IndividualDisabilityRepository;
import dev.chillin9panda.ecdd_pms.request.BeneficiaryRequest;
import dev.chillin9panda.ecdd_pms.request.IndividualDisabilityRequest;
import dev.chillin9panda.ecdd_pms.response.BeneficiaryResponse;
import dev.chillin9panda.ecdd_pms.util.SecurityUtil;
import jakarta.persistence.EntityNotFoundException;
import jakarta.transaction.Transactional;

/**
 * BeneficiaryService
 */
@Service
public class BeneficiaryService {
  private final BeneficiaryRepository beneficiaryRepository;
  private final BeneficiaryTypeRepository beneficiaryTypeRepository;
  private final SecurityUtil securityUtil;
  private final IndividualDisabilityService individualDisabilityService;
  private final DisabilityTypeRepository disabilityTypeRepository;
  private final IndividualDisabilityRepository individualDisabilityRepository;
  private final ProjectBeneficiaryService projectBeneficiaryService;
  private final TaskBeneficiaryService taskBeneficiaryService;

  public BeneficiaryService(
      BeneficiaryRepository beneficiaryRepository,
      SecurityUtil securityUtil,
      BeneficiaryTypeRepository beneficiaryTypeRepository,
      DisabilityTypeRepository disabilityTypeRepository,
      IndividualDisabilityRepository individualDisabilityRepository,
      IndividualDisabilityService individualDisabilityService,
      ProjectBeneficiaryService projectBeneficiaryService,
      TaskBeneficiaryService taskBeneficiaryService) {
    this.beneficiaryRepository = beneficiaryRepository;
    this.beneficiaryTypeRepository = beneficiaryTypeRepository;
    this.securityUtil = securityUtil;
    this.individualDisabilityService = individualDisabilityService;
    this.disabilityTypeRepository = disabilityTypeRepository;
    this.individualDisabilityRepository = individualDisabilityRepository;
    this.projectBeneficiaryService = projectBeneficiaryService;
    this.taskBeneficiaryService = taskBeneficiaryService;
  }

  @Transactional
  public Map<String, String> createBeneficiary(BeneficiaryRequest.Create request) {
    if (null != request.email()) {
      if (beneficiaryRepository.existsByEmailAndIsDeleted(request.email(), false)) {
        throw new IllegalArgumentException("Beneficiary with this email already exists.");
      }
    }

    if (beneficiaryRepository.existsByPhoneNumberAndIsDeleted(request.phoneNumber(), false)) {
      throw new IllegalArgumentException("Beneficiary with this phone number already exists.");
    }

    var beneficiaryType = null == request.beneficiaryTypeId() ? null
        : beneficiaryTypeRepository.findByIdAndIsDeleted(request.beneficiaryTypeId(), false)
            .orElseThrow(() -> new EntityNotFoundException("Beneficiary type not found"));

    String title = request.title();

    if (null == title || title.isBlank()) {
      title = request.gender().equals(Gender.Male) ? "Mr." : "Ms.";
    }

    var beneficiary = beneficiaryRepository.save(
        new Beneficiary(
            title,
            request.firstName(),
            request.middleName(),
            request.lastName(),
            request.gender(),
            request.phoneNumber(),
            request.email(),
            request.dateOfBirth(),
            request.address(),
            request.isDisabled(),
            beneficiaryType,
            securityUtil.getLoggedInUser()));
    if (request.isDisabled()) {
      var disabilityTypeIds = request.disabilityTypeIds();
      if (1 == disabilityTypeIds.size()) {
        var disabilityType = disabilityTypeRepository
            .findByIdAndIsDeleted(disabilityTypeIds.getFirst(), false)
            .orElseThrow(() -> new EntityNotFoundException("Disability type not found."));

        if (!individualDisabilityRepository
            .existsByDisabilityTypeAndBeneficiaryAndIsDeleted(
                disabilityType, beneficiary, false)) {

          individualDisabilityService.assignDisability(
              new IndividualDisabilityRequest.Assign(
                  null,
                  beneficiary,
                  disabilityType,
                  null));
        }
      } else if (disabilityTypeIds.size() > 1) {
        List<DisabilityType> disabilityTypes = new ArrayList<>();

        for (var disabilityTypeId : disabilityTypeIds) {
          var disabilityTypeOpt = disabilityTypeRepository.findByIdAndIsDeleted(disabilityTypeId, false);
          if (disabilityTypeOpt.isPresent()
              && !individualDisabilityRepository
                  .existsByDisabilityTypeAndBeneficiaryAndIsDeleted(
                      disabilityTypeOpt.get(), beneficiary, false)) {
            disabilityTypes.add(disabilityTypeOpt.get());
          }
        }

        if (!disabilityTypes.isEmpty()) {
          individualDisabilityService.assignDisability(
              new IndividualDisabilityRequest.Assign(
                  null,
                  beneficiary,
                  null,
                  disabilityTypes));
        }

      }
    }

    return Map.of("message", "Beneficiary created successfully");
  }

  @Transactional
  public Map<String, String> deleteBeneficiary(UUID beneficiaryId) {
    var beneficiary = beneficiaryRepository.findByIdAndIsDeleted(beneficiaryId, false)
        .orElseThrow(() -> new EntityNotFoundException("Beneficiary not found"));

    beneficiary.setDeleted(true);
    beneficiary.setDeletedBy(securityUtil.getLoggedInUser());
    beneficiary.setDeletedDate(LocalDateTime.now());
    beneficiaryRepository.save(beneficiary);

    projectBeneficiaryService.onBeneficiaryDelete(beneficiary);
    taskBeneficiaryService.onBeneficiaryDelete(beneficiary);

    return Map.of("message", "Beneficiary deleted");
  }

  public BeneficiaryResponse.Beneficairies getBeneficiaries(Pageable pageable) {
    var page = beneficiaryRepository.findAllByIsDeleted(false, pageable);

    var beneficairies = page.map(
        bn -> new BeneficiaryResponse.Beneficiary(
            bn.getId(),
            bn.getTitle() + " " +
                bn.getFirstName() + " " +
                bn.getMiddleName() + " " +
                bn.getLastName(),
            bn.getPhoneNumber(),
            bn.getEmail(),
            bn.getCreatedDate()));

    return new BeneficiaryResponse.Beneficairies(
        beneficairies.getContent(),
        beneficairies.getTotalElements(),
        beneficairies.getTotalPages());
  }

  public BeneficiaryResponse.Detail getBeneficiaryById(UUID beneficiaryId) {
    var beneficiary = beneficiaryRepository.findByIdAndIsDeleted(beneficiaryId, false)
        .orElseThrow(() -> new EntityNotFoundException("Beneficiary not found"));

    return new BeneficiaryResponse.Detail(
        beneficiary.getId(),
        beneficiary.getTitle(),
        beneficiary.getFirstName(),
        beneficiary.getMiddleName(),
        beneficiary.getLastName(),
        beneficiary.getGender().toString(),
        beneficiary.getPhoneNumber(),
        beneficiary.getEmail(),
        beneficiary.getAddress(),
        beneficiary.isDisabled(),
        beneficiary.getDateOfBirth(),
        beneficiary.getCreatedDate(),
        List.of(
            Map.of("id", beneficiary.getBeneficiaryType().getId().toString()),
            Map.of("name", beneficiary.getBeneficiaryType().getName())),
        List.of(
            Map.of("id", beneficiary.getCreatedBy().getId().toString()),
            Map.of("username", beneficiary.getCreatedBy().getUsername())),
        individualDisabilityService.getDisabilities(null, beneficiary));
  }

  @Transactional
  public Map<String, String> updateBeneficiary(BeneficiaryRequest.Update request) {
    var beneficiary = beneficiaryRepository.findByIdAndIsDeleted(request.id(), false)
        .orElseThrow(() -> new EntityNotFoundException("Beneficiary not found"));

    beneficiary.setTitle(request.title());
    beneficiary.setFirstName(request.firstName());
    beneficiary.setMiddleName(request.middleName());
    beneficiary.setLastName(request.lastName());
    beneficiary.setGender(request.gender());
    beneficiary.setPhoneNumber(request.phoneNumber());
    beneficiary.setEmail(request.email());
    beneficiary.setAddress(request.address());
    beneficiary.setDateOfBirth(request.dateOfBirth());
    beneficiary.setDisabled(request.isDisabled());

    var bType = beneficiaryTypeRepository.findByIdAndIsDeleted(request.beneficiaryTypeId(), false)
        .orElseThrow(() -> new EntityNotFoundException("Beneficiary type not found"));

    if (!bType.equals(beneficiary.getBeneficiaryType())) {
      beneficiary.setBeneficiaryType(bType);
    }

    beneficiaryRepository.save(beneficiary);

    var existingDisabilities = individualDisabilityRepository.findAllByBeneficiaryAndIsDeleted(
        beneficiary,
        false);

    var requestedIds = new HashSet<>(request.disabilityTypeIds());

    var existingIds = existingDisabilities.stream()
        .map(d -> d.getDisabilityType().getId())
        .collect(Collectors.toSet());

    var updatedDisabilities = existingDisabilities.stream()
        .filter(d -> !requestedIds.contains(d.getDisabilityType().getId()))
        .collect(Collectors.toCollection(ArrayList::new));

    for (var d : updatedDisabilities) {
      d.setDeleted(true);
    }

    var idsToAdd = requestedIds.stream()
        .filter(id -> !existingIds.contains(id))
        .toList();

    var disabilities = disabilityTypeRepository.findAllByIdInAndIsDeleted(idsToAdd, false);

    var user = securityUtil.getLoggedInUser();

    for (var d : disabilities) {
      updatedDisabilities.add(new IndividualDisability(
          d,
          null,
          beneficiary,
          user));
    }

    individualDisabilityRepository.saveAll(updatedDisabilities);

    return Map.of("message", "Beneficairy info updated.");
  }

  public long getTotalBeneficiaryCount() {
    return beneficiaryRepository.count();
  }

  public long getBeneficiaryCountByIsDeleted(boolean isDeleted) {
    return beneficiaryRepository.countByIsDeleted(isDeleted);
  }
}
