package dev.chillin9panda.ecdd_pms.util;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.stereotype.Component;

import dev.chillin9panda.ecdd_pms.enums.BudgetEntryType;
import dev.chillin9panda.ecdd_pms.model.Project;
import dev.chillin9panda.ecdd_pms.model.ProjectBudgetEntry;
import dev.chillin9panda.ecdd_pms.repository.FundIncomeRepository;
import dev.chillin9panda.ecdd_pms.repository.ProjectBudgetEntryRepository;

/**
 * BudgetUtil
 */
@Component
public class BudgetUtil {
  private final FundIncomeRepository fundIncomeRepository;
  private final ProjectBudgetEntryRepository projectBudgetEntryRepository;

  public BudgetUtil(
      FundIncomeRepository fundIncomeRepository,
      ProjectBudgetEntryRepository projectBudgetEntryRepository) {
    this.fundIncomeRepository = fundIncomeRepository;
    this.projectBudgetEntryRepository = projectBudgetEntryRepository;
  }

  public BigDecimal calculateAvailableFund() {
    var funds = fundIncomeRepository.findAllByIsDeleted(false);
    var total = BigDecimal.ZERO;
    if (funds.isEmpty()) {
      return total;
    }

    for (var fund : funds) {
      total = total.add(fund.getAmount());
    }

    // Assigned to project amount - The amount thats left after project complition
    var assignedToProject = calculateProjectBudgetEntry(BudgetEntryType.Addition)
        .subtract(calculateProjectBudgetEntry(BudgetEntryType.RETURN_TO_ORIGIN));

    total = total.subtract(assignedToProject);

    return total;
  }

  public BigDecimal calculateProjectBudgetEntry(BudgetEntryType entryType) {
    var budgetEntries = projectBudgetEntryRepository
        .findAllByEntryTypeAndIsDeleted(entryType, false);

    return calculateProjectBudget(budgetEntries);
  }

  public BigDecimal calculateBudgetEntryByProject(Project project, BudgetEntryType entryType) {
    var budgetEntries = projectBudgetEntryRepository
        .findAllByProjectAndEntryTypeAndIsDeleted(project, entryType, false);
    return calculateProjectBudget(budgetEntries);
  }

  private BigDecimal calculateProjectBudget(List<ProjectBudgetEntry> budgetEntries) {
    var total = BigDecimal.ZERO;

    if (budgetEntries.isEmpty()) {
      return total;
    }

    for (var budgetEntry : budgetEntries) {
      total = total.add(budgetEntry.getAmount());
    }

    return total;
  }
}
