package dev.chillin9panda.ecdd_pms.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import dev.chillin9panda.ecdd_pms.exception.DuplicateEntryException;
import dev.chillin9panda.ecdd_pms.model.Beneficiary;
import dev.chillin9panda.ecdd_pms.model.ProjectBeneficiary;
import dev.chillin9panda.ecdd_pms.repository.BeneficiaryRepository;
import dev.chillin9panda.ecdd_pms.repository.ProjectBeneficiaryRepository;
import dev.chillin9panda.ecdd_pms.repository.ProjectRepository;
import dev.chillin9panda.ecdd_pms.request.ProjectBeneficiaryRequest;
import dev.chillin9panda.ecdd_pms.response.ProjectBeneficiaryResponse;
import dev.chillin9panda.ecdd_pms.util.SecurityUtil;
import dev.chillin9panda.ecdd_pms.util.StringOperations;
import jakarta.persistence.EntityNotFoundException;
import jakarta.transaction.Transactional;

/**
 * ProjectBeneficiaryService
 */
@Service
public class ProjectBeneficiaryService {
  private final ProjectBeneficiaryRepository projectBeneficiaryRepository;
  private final ProjectRepository projectRepository;
  private final BeneficiaryRepository beneficiaryRepository;
  private final SecurityUtil securityUtil;
  private final StringOperations stringOperations;

  public ProjectBeneficiaryService(
      ProjectBeneficiaryRepository projectBeneficiaryRepository,
      ProjectRepository projectRepository,
      BeneficiaryRepository beneficiaryRepository,
      SecurityUtil securityUtil,
      StringOperations stringOperations) {
    this.projectBeneficiaryRepository = projectBeneficiaryRepository;
    this.projectRepository = projectRepository;
    this.beneficiaryRepository = beneficiaryRepository;
    this.securityUtil = securityUtil;
    this.stringOperations = stringOperations;
  }

  @Transactional
  public Map<String, String> assignBeneficiaries(ProjectBeneficiaryRequest.Assign request) {
    var project = projectRepository.findByIdAndIsDeleted(request.projectId(), false)
        .orElseThrow(() -> new EntityNotFoundException("Project not found"));

    List<Beneficiary> beneficiaries = new ArrayList<>();
    for (var id : request.beneficiaryIds()) {
      var beneficiaryOpt = beneficiaryRepository.findByIdAndIsDeleted(id, false);
      if (beneficiaryOpt.isEmpty()) {
        throw new EntityNotFoundException("Beneficary not found with id: " + id);
      }

      if (beneficiaryOpt.isPresent()) {
        var beneficiary = beneficiaryOpt.get();
        if (projectBeneficiaryRepository.existsByBeneficiaryAndIsRemoved(beneficiary, false)) {
          throw new DuplicateEntryException("Beneficiary " +
              stringOperations.constructName(
                  beneficiary.getTitle(),
                  beneficiary.getFirstName(),
                  beneficiary.getMiddleName(),
                  beneficiary.getLastName())
              + " already assigned to this Project");
        } else {
          beneficiaries.add(beneficiaryOpt.get());
        }
      }
    }

    for (var beneficiary : beneficiaries) {
      projectBeneficiaryRepository.save(
          new ProjectBeneficiary(
              beneficiary,
              securityUtil.getLoggedInUser(),
              project));
    }

    return Map.of("messgae", "Beneficiaries assigned to project");
  }

  @Transactional
  protected void onBeneficiaryDelete(Beneficiary beneficiary) {
    var projectBeneficiaries = projectBeneficiaryRepository.findAllByBeneficiaryAndIsRemoved(beneficiary, false);

    if (projectBeneficiaries.isEmpty()) {
      return;
    }

    for (var projectBeneficiary : projectBeneficiaries) {
      projectBeneficiary.setRemoved(true);
      projectBeneficiary.setRemovedBy(securityUtil.getLoggedInUser());
      projectBeneficiary.setRemovedDate(LocalDateTime.now());
    }

    projectBeneficiaryRepository.saveAll(projectBeneficiaries);
  }

  public Map<String, String> removeBeneficiary(UUID projectBeneficiaryId) {
    var projectBeneficiary = projectBeneficiaryRepository
        .findByIdAndIsRemoved(projectBeneficiaryId, false)
        .orElseThrow(() -> new EntityNotFoundException("Beneficiary not found in project"));

    projectBeneficiary.setRemoved(true);
    projectBeneficiary.setRemovedBy(securityUtil.getLoggedInUser());
    projectBeneficiary.setRemovedDate(LocalDateTime.now());
    projectBeneficiaryRepository.save(projectBeneficiary);

    return Map.of("message", "Beneficiary removed from project");
  }

  public ProjectBeneficiaryResponse.ProjectBeneficiariesMinimal getProjectUnassignedBeneficiaries(UUID projectId) {
    var project = projectRepository.findByIdAndIsDeleted(projectId, false)
        .orElseThrow(() -> new EntityNotFoundException("Project not found"));

    var beneficiaries = beneficiaryRepository.findAllByIsDeleted(false);

    var assignedBeneficiaries = projectBeneficiaryRepository
        .findAllByProjectAndIsRemoved(project, false)
        .stream()
        .map(projectBeneficiary -> projectBeneficiary.getBeneficiary().getId())
        .toList();

    var unassignedBeneficiaries = beneficiaries
        .stream()
        .filter(beneficiary -> !assignedBeneficiaries.contains(beneficiary.getId()))
        .map(beneficiary -> new ProjectBeneficiaryResponse.ProjectBeneficiaryMinimal(
            null,
            beneficiary.getId(),
            stringOperations.contructNameFromObject(beneficiary),
            beneficiary.getPhoneNumber()))
        .toList();

    return new ProjectBeneficiaryResponse.ProjectBeneficiariesMinimal(unassignedBeneficiaries);
  }

  public ProjectBeneficiaryResponse.ProjectBeneficiaries getProjectBeneficiaries(UUID projectId, Pageable pageable) {
    var project = projectRepository.findByIdAndIsDeleted(projectId, false)
        .orElseThrow(() -> new EntityNotFoundException("Project not found"));

    var beneficiaries = projectBeneficiaryRepository.findAllByProject(project, pageable)
        .map(b -> new ProjectBeneficiaryResponse.ProjectBeneficiary(
            b.getId(),
            List.of(
                Map.of("id", b.getBeneficiary().getId().toString()),
                Map.of(
                    "name", stringOperations.constructName(
                        b.getBeneficiary().getTitle(),
                        b.getBeneficiary().getFirstName(),
                        b.getBeneficiary().getMiddleName(),
                        b.getBeneficiary().getLastName()))),
            List.of(
                Map.of("id", b.getAssignedBy().getId().toString()),
                Map.of("username", b.getAssignedBy().getUsername())),
            b.getAssignedDate(),
            b.isRemoved(),
            b.getRemovedDate()));

    return new ProjectBeneficiaryResponse.ProjectBeneficiaries(
        beneficiaries.getContent(),
        beneficiaries.getTotalElements(),
        beneficiaries.getTotalPages());
  }

  public ProjectBeneficiaryResponse.ProjectBeneficiariesMinimal getProjectBeneficiaries(UUID projectId) {
    var project = projectRepository.findByIdAndIsDeleted(projectId, false)
        .orElseThrow(() -> new EntityNotFoundException("Project not found"));

    return new ProjectBeneficiaryResponse.ProjectBeneficiariesMinimal(
        projectBeneficiaryRepository.findAllByProjectAndIsRemoved(project, false)
            .stream()
            .map(b -> new ProjectBeneficiaryResponse.ProjectBeneficiaryMinimal(
                b.getId(),
                b.getBeneficiary().getId(),
                stringOperations.contructNameFromObject(b.getBeneficiary()),
                b.getBeneficiary().getPhoneNumber()))
            .toList());
  }

  public int getCountByProject(UUID projectId) {
    var project = projectRepository.findByIdAndIsDeleted(projectId, false)
        .orElseThrow(() -> new EntityNotFoundException("Project not found"));
    return projectBeneficiaryRepository.countByProject(project);
  }
}
