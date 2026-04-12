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
import dev.chillin9panda.ecdd_pms.model.TaskBeneficiary;
import dev.chillin9panda.ecdd_pms.repository.BeneficiaryRepository;
import dev.chillin9panda.ecdd_pms.repository.ProjectBeneficiaryRepository;
import dev.chillin9panda.ecdd_pms.repository.TaskBeneficiaryRepository;
import dev.chillin9panda.ecdd_pms.repository.TaskRepository;
import dev.chillin9panda.ecdd_pms.request.TaskBeneficiaryRequest;
import dev.chillin9panda.ecdd_pms.response.TaskBeneficiaryResponse;
import dev.chillin9panda.ecdd_pms.util.SecurityUtil;
import dev.chillin9panda.ecdd_pms.util.StringOperations;
import dev.chillin9panda.ecdd_pms.util.UserUtils;
import jakarta.persistence.EntityNotFoundException;
import jakarta.transaction.Transactional;

/**
 * TaskBeneficiaryService
 */
@Service
public class TaskBeneficiaryService {
  private final TaskBeneficiaryRepository taskBeneficiaryRepository;
  private final TaskRepository taskRepository;
  private final BeneficiaryRepository beneficiaryRepository;
  private final SecurityUtil securityUtil;
  private final StringOperations stringOperations;
  private final UserUtils userUtils;

  public TaskBeneficiaryService(
      ProjectBeneficiaryRepository projectBeneficiaryRepository,
      BeneficiaryRepository beneficiaryRepository,
      SecurityUtil securityUtil,
      StringOperations stringOperations,
      TaskBeneficiaryRepository taskBeneficiaryRepository,
      TaskRepository taskRepository,
      UserUtils userUtils) {
    this.taskBeneficiaryRepository = taskBeneficiaryRepository;
    this.taskRepository = taskRepository;
    this.beneficiaryRepository = beneficiaryRepository;
    this.securityUtil = securityUtil;
    this.stringOperations = stringOperations;
    this.userUtils = userUtils;
  }

  @Transactional
  public Map<String, String> assignBeneficiaries(TaskBeneficiaryRequest.Assign request) {
    var task = taskRepository.findByIdAndIsDeleted(request.taskId(), false)
        .orElseThrow(() -> new EntityNotFoundException("Task not found"));

    List<Beneficiary> beneficiaries = new ArrayList<>();
    for (var id : request.beneficiaryIds()) {
      var beneficiaryOpt = beneficiaryRepository.findByIdAndIsDeleted(id, false);
      if (beneficiaryOpt.isEmpty()) {
        throw new EntityNotFoundException("Beneficary not found with id: " + id);
      }

      if (beneficiaryOpt.isPresent()) {
        var beneficiary = beneficiaryOpt.get();

        if (taskBeneficiaryRepository
            .existsByTask_ProjectAndBeneficiaryAndIsRemoved(
                task.getProject(), beneficiary, false)) {
          throw new IllegalStateException("Beneficiary not found in project");
        }

        if (taskBeneficiaryRepository.existsByTaskAndBeneficiaryAndIsRemoved(
            task, beneficiary, false)) {
          throw new DuplicateEntryException("Beneficiary " +
              stringOperations.constructName(
                  beneficiary.getTitle(),
                  beneficiary.getFirstName(),
                  beneficiary.getMiddleName(),
                  beneficiary.getLastName())
              + " already assigned to this task");
        } else {
          beneficiaries.add(beneficiaryOpt.get());
        }
      }
    }

    for (var beneficiary : beneficiaries) {
      taskBeneficiaryRepository.save(
          new TaskBeneficiary(
              task,
              beneficiary,
              securityUtil.getLoggedInUser()));
    }

    return Map.of("messgae", "Beneficiaries assigned to task");
  }

  @Transactional
  protected void onBeneficiaryDelete(Beneficiary beneficiary) {
    var taskBeneficiaries = taskBeneficiaryRepository
        .findAllByBeneficiaryAndIsRemoved(beneficiary, false);

    if (taskBeneficiaries.isEmpty()) {
      return;
    }

    for (var taskBeneficiary : taskBeneficiaries) {
      taskBeneficiary.setRemoved(true);
      taskBeneficiary.setRemovedBy(securityUtil.getLoggedInUser());
      taskBeneficiary.setRemovedDate(LocalDateTime.now());
    }

    taskBeneficiaryRepository.saveAll(taskBeneficiaries);
  }

  public Map<String, String> removeBeneficiary(UUID taskBeneficiaryId) {
    var taskBeneficiary = taskBeneficiaryRepository
        .findByIdAndIsRemoved(taskBeneficiaryId, false)
        .orElseThrow(() -> new EntityNotFoundException("Beneficiary not found in task"));

    taskBeneficiary.setRemoved(true);
    taskBeneficiary.setRemovedBy(securityUtil.getLoggedInUser());
    taskBeneficiary.setRemovedDate(LocalDateTime.now());
    taskBeneficiaryRepository.save(taskBeneficiary);

    return Map.of("message", "Beneficiary removed from task");
  }

  public TaskBeneficiaryResponse.TaskBeneficiaries getTaskBeneficiaries(UUID taskId, Pageable pageable) {
    var task = taskRepository.findByIdAndIsDeleted(taskId, false)
        .orElseThrow(() -> new EntityNotFoundException("Task not found"));

    var beneficiaries = taskBeneficiaryRepository.findAllByTask(task, pageable)
        .map(b -> new TaskBeneficiaryResponse.TaskBeneficiary(
            b.getId(),
            List.of(
                Map.of("id", b.getBeneficiary().getId().toString()),
                Map.of(
                    "name", stringOperations.constructName(
                        b.getBeneficiary().getTitle(),
                        b.getBeneficiary().getFirstName(),
                        b.getBeneficiary().getMiddleName(),
                        b.getBeneficiary().getLastName()))),
            userUtils.getUserIdAndUsernameMapped(b.getAssignedBy()),
            b.getAssignedDate(),
            b.isRemoved(),
            b.getRemovedDate()));

    return new TaskBeneficiaryResponse.TaskBeneficiaries(
        beneficiaries.getContent(),
        beneficiaries.getTotalElements(),
        beneficiaries.getTotalPages());
  }

}
