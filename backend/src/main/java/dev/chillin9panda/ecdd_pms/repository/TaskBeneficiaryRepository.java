package dev.chillin9panda.ecdd_pms.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import dev.chillin9panda.ecdd_pms.model.Beneficiary;
import dev.chillin9panda.ecdd_pms.model.Project;
import dev.chillin9panda.ecdd_pms.model.Task;
import dev.chillin9panda.ecdd_pms.model.TaskBeneficiary;

/**
 * TaskBeneficiaryRepository
 */
@Repository
public interface TaskBeneficiaryRepository extends JpaRepository<TaskBeneficiary, UUID> {
  boolean existsByTaskAndBeneficiaryAndIsRemoved(
      Task task, Beneficiary beneficiary, boolean isRemoved);

  boolean existsByTask_ProjectAndBeneficiaryAndIsRemoved(
      Project project, Beneficiary beneficiary, boolean isRemoved);

  Optional<TaskBeneficiary> findByIdAndIsRemoved(UUID id, boolean isRemoved);

  List<TaskBeneficiary> findAllByBeneficiaryAndIsRemoved(Beneficiary beneficiary, boolean isRemoved);

  Page<TaskBeneficiary> findAllByTask(Task task, Pageable pageable);
}
