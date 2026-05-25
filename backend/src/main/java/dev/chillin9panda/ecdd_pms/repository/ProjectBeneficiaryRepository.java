package dev.chillin9panda.ecdd_pms.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import dev.chillin9panda.ecdd_pms.model.Beneficiary;
import dev.chillin9panda.ecdd_pms.model.Project;
import dev.chillin9panda.ecdd_pms.model.ProjectBeneficiary;

/**
 * ProjectBeneficiaryRepository
 */
public interface ProjectBeneficiaryRepository extends JpaRepository<ProjectBeneficiary, UUID> {
  boolean existsByBeneficiaryAndIsRemoved(Beneficiary beneficiary, boolean isRemoved);

  /**
   * @deprecated should use findByIdAndIsRemoved(UUID id, boolean isRemoved)
   */
  @Deprecated(forRemoval = true)
  Optional<ProjectBeneficiary> findByProject_IdAndBeneficiary_IdAndIsRemoved(
      UUID projectId, UUID beneficiaryId, boolean isRemoved);

  Optional<ProjectBeneficiary> findByIdAndIsRemoved(UUID id, boolean isRemoved);

  List<ProjectBeneficiary> findAllByBeneficiaryAndIsRemoved(Beneficiary beneficiary, boolean isRemoved);

  Page<ProjectBeneficiary> findAllByProject(Project project, Pageable pageable);

  List<ProjectBeneficiary> findAllByProject(Project project);

  List<ProjectBeneficiary> findAllByProjectAndIsRemoved(Project project, boolean isRemoved);

  int countByProject(Project project);
}
