package dev.chillin9panda.ecdd_pms.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import dev.chillin9panda.ecdd_pms.enums.BudgetEntryType;
import dev.chillin9panda.ecdd_pms.model.Project;
import dev.chillin9panda.ecdd_pms.model.ProjectBudgetEntry;

/**
 * ProjectBudgetEntryRepository
 */
@Repository
public interface ProjectBudgetEntryRepository extends JpaRepository<ProjectBudgetEntry, UUID> {
  List<ProjectBudgetEntry> findAllByProjectAndEntryTypeAndIsDeleted(
      Project project, BudgetEntryType entryType, boolean isDeleted);

  List<ProjectBudgetEntry> findAllByEntryTypeAndIsDeleted(BudgetEntryType entryType, boolean isDeleted);

  Optional<ProjectBudgetEntry> findByIdAndIsDeleted(UUID id, boolean isDeleted);

  Page<ProjectBudgetEntry> findAllByProjectAndIsDeleted(
      Project project, boolean isDeleted, Pageable pageable);

  List<ProjectBudgetEntry> findAllByProjectAndIsDeleted(Project project, boolean isDeleted);
}
