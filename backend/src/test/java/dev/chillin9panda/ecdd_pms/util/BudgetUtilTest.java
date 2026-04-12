package dev.chillin9panda.ecdd_pms.util;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyBoolean;
import static org.mockito.Mockito.*;

import java.math.BigDecimal;
import java.util.Collections;
import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.context.ActiveProfiles;

import dev.chillin9panda.ecdd_pms.enums.BudgetEntryType;
import dev.chillin9panda.ecdd_pms.model.FundIncome;
import dev.chillin9panda.ecdd_pms.model.Project;
import dev.chillin9panda.ecdd_pms.model.ProjectBudgetEntry;
import dev.chillin9panda.ecdd_pms.model.Task;
import dev.chillin9panda.ecdd_pms.model.TaskBudgetEntry;
import dev.chillin9panda.ecdd_pms.repository.FundIncomeRepository;
import dev.chillin9panda.ecdd_pms.repository.ProjectBudgetEntryRepository;
import dev.chillin9panda.ecdd_pms.repository.TaskBudgetEntryRepository;

@ExtendWith(MockitoExtension.class)
@ActiveProfiles("test")
@DisplayName("Budget utils Tests")
class BudgetUtilTest {

  @Mock
  private FundIncomeRepository fundIncomeRepository;

  @Mock
  private ProjectBudgetEntryRepository projectBudgetEntryRepository;

  @Mock
  private TaskBudgetEntryRepository taskBudgetEntryRepository;

  @InjectMocks
  private BudgetUtil budgetUtil;

  private Project mockProject;
  private Task mockTask;

  @BeforeEach
  void setUp() {
    mockProject = new Project();
    mockTask = new Task();
  }

  @Test
  @DisplayName("calculateAvailableFund should subtract net project assignments from total income")
  void calculateAvailableFund_ShouldReturnCorrectBalance() {
    FundIncome income = new FundIncome();
    income.setAmount(new BigDecimal("1000.00"));
    when(fundIncomeRepository.findAllByIsDeleted(false)).thenReturn(List.of(income));

    ProjectBudgetEntry pAdd = new ProjectBudgetEntry();
    pAdd.setAmount(new BigDecimal("400.00"));
    when(projectBudgetEntryRepository.findAllByEntryTypeAndIsDeleted(BudgetEntryType.Addition, false))
        .thenReturn(List.of(pAdd));

    ProjectBudgetEntry pReturn = new ProjectBudgetEntry();
    pReturn.setAmount(new BigDecimal("100.00"));
    when(projectBudgetEntryRepository.findAllByEntryTypeAndIsDeleted(BudgetEntryType.RETURN_TO_ORIGIN, false))
        .thenReturn(List.of(pReturn));

    BigDecimal result = budgetUtil.calculateAvailableFund();

    assertEquals(new BigDecimal("700.00"), result);
  }

  @Test
  @DisplayName("calculateAvailableFund should return zero when no funds exist")
  void calculateAvailableFund_Empty_ShouldReturnZero() {
    when(fundIncomeRepository.findAllByIsDeleted(false)).thenReturn(Collections.emptyList());

    BigDecimal result = budgetUtil.calculateAvailableFund();

    assertEquals(BigDecimal.ZERO, result);
  }

  @Test
  @DisplayName("calculateAvailableProjectFund should correctly calculate: Addition - Deduction + Return")
  void calculateAvailableProjectFund_ShouldCalculateCorrectly() {
    ProjectBudgetEntry pAdd = new ProjectBudgetEntry();
    pAdd.setAmount(new BigDecimal("500.00"));
    when(projectBudgetEntryRepository.findAllByProjectAndEntryTypeAndIsDeleted(mockProject, BudgetEntryType.Addition,
        false))
        .thenReturn(List.of(pAdd));

    ProjectBudgetEntry pDed = new ProjectBudgetEntry();
    pDed.setAmount(new BigDecimal("200.00"));
    when(projectBudgetEntryRepository.findAllByProjectAndEntryTypeAndIsDeleted(mockProject, BudgetEntryType.Deduction,
        false))
        .thenReturn(List.of(pDed));

    ProjectBudgetEntry pRet = new ProjectBudgetEntry();
    pRet.setAmount(new BigDecimal("50.00"));
    when(projectBudgetEntryRepository.findAllByProjectAndEntryTypeAndIsDeleted(mockProject,
        BudgetEntryType.RETURN_TO_ORIGIN, false))
        .thenReturn(List.of(pRet));

    BigDecimal result = budgetUtil.calculateAvailableProjectFund(mockProject);

    assertEquals(new BigDecimal("350.00"), result);
  }

  @Test
  @DisplayName("calculateAvailableTaskFund should correctly calculate: Addition - Deduction + Return")
  void calculateAvailableTaskFund_ShouldCalculateCorrectly() {
    TaskBudgetEntry tAdd = new TaskBudgetEntry();
    tAdd.setAmount(new BigDecimal("100.00"));
    when(taskBudgetEntryRepository.findAllByTaskAndEntryTypeAndIsDeleted(mockTask, BudgetEntryType.Addition, false))
        .thenReturn(List.of(tAdd));

    TaskBudgetEntry tDed = new TaskBudgetEntry();
    tDed.setAmount(new BigDecimal("30.00"));
    when(taskBudgetEntryRepository.findAllByTaskAndEntryTypeAndIsDeleted(mockTask, BudgetEntryType.Deduction, false))
        .thenReturn(List.of(tDed));

    TaskBudgetEntry tRet = new TaskBudgetEntry();
    tRet.setAmount(new BigDecimal("10.00"));
    when(taskBudgetEntryRepository.findAllByTaskAndEntryTypeAndIsDeleted(mockTask, BudgetEntryType.RETURN_TO_ORIGIN,
        false))
        .thenReturn(List.of(tRet));

    BigDecimal result = budgetUtil.calculateAvailableTaskFund(mockTask);

    assertEquals(new BigDecimal("80.00"), result);
  }

  @Test
  @DisplayName("calculateBudgetEntryByTask should return zero if no entries found")
  void calculateBudgetEntryByTask_Empty_ShouldReturnZero() {
    when(taskBudgetEntryRepository.findAllByTaskAndEntryTypeAndIsDeleted(any(), any(), anyBoolean()))
        .thenReturn(Collections.emptyList());

    BigDecimal result = budgetUtil.calculateBudgetEntryByTask(mockTask, BudgetEntryType.Addition);

    assertEquals(BigDecimal.ZERO, result);
  }
}
