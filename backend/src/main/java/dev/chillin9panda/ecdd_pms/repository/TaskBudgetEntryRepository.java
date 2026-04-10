package dev.chillin9panda.ecdd_pms.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import dev.chillin9panda.ecdd_pms.enums.BudgetEntryType;
import dev.chillin9panda.ecdd_pms.model.Task;
import dev.chillin9panda.ecdd_pms.model.TaskBudgetEntry;

/**
 * TaskBudgetEntryRepository
 */
@Repository
public interface TaskBudgetEntryRepository extends JpaRepository<TaskBudgetEntry, UUID> {

  Optional<TaskBudgetEntry> findByIdAndIsDeleted(UUID id, boolean isDeleted);

  List<TaskBudgetEntry> findAllByTaskAndEntryTypeAndIsDeleted(
      Task task, BudgetEntryType entryType, boolean isDeleted);

  List<TaskBudgetEntry> findAllByEntryTypeAndIsDeleted(BudgetEntryType entryType, boolean isDeleted);

  Page<TaskBudgetEntry> findAllByTaskAndIsDeleted(Task task, boolean isDeleted, Pageable pageable);
}
