package dev.chillin9panda.ecdd_pms.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import dev.chillin9panda.ecdd_pms.model.FundIncome;
import dev.chillin9panda.ecdd_pms.repository.CurrencyRepository;
import dev.chillin9panda.ecdd_pms.repository.FundIncomeRepository;
import dev.chillin9panda.ecdd_pms.repository.FundSourceRepository;
import dev.chillin9panda.ecdd_pms.request.FundIncomeRequest;
import dev.chillin9panda.ecdd_pms.response.FundIncomeResponse;
import dev.chillin9panda.ecdd_pms.util.BudgetUtil;
import dev.chillin9panda.ecdd_pms.util.SecurityUtil;
import jakarta.persistence.EntityNotFoundException;

/**
 * FundIncomeSerivce
 */
@Service
public class FundIncomeService {
  private final FundIncomeRepository fundIncomeRepository;
  private final SecurityUtil securityUtil;
  private final FundSourceRepository fundSourceRepository;
  private final CurrencyRepository currencyRepository;
  private final BudgetUtil budgetUtil;

  public FundIncomeService(
      FundIncomeRepository fundIncomeRepository,
      SecurityUtil securityUtil,
      FundSourceRepository fundSourceRepository,
      CurrencyRepository currencyRepository,
      BudgetUtil budgetUtil) {
    this.fundIncomeRepository = fundIncomeRepository;
    this.securityUtil = securityUtil;
    this.fundSourceRepository = fundSourceRepository;
    this.currencyRepository = currencyRepository;
    this.budgetUtil = budgetUtil;
  }

  public Map<String, String> addEntry(FundIncomeRequest.Create request) {
    var fundSource = fundSourceRepository.findByIdAndIsDeleted(request.fundSourceId(), false)
        .orElseThrow(() -> new EntityNotFoundException("Fund source not found"));

    var currencyOpt = currencyRepository.findById(request.currencyId());

    if (currencyOpt.isEmpty()) {
      throw new EntityNotFoundException("Currency not found");
    }

    var currency = currencyOpt.get();

    if (!currency.isActive()) {
      throw new IllegalStateException("Currency not active");
    }

    fundIncomeRepository.save(
        new FundIncome(
            fundSource,
            request.amount(),
            currency,
            request.remark(),
            request.recievedDate(),
            securityUtil.getLoggedInUser()));

    return Map.of("message", "Funding added successfully");
  }

  public Map<String, String> deleteFund(UUID fundIncomeId) {
    var fundIncome = fundIncomeRepository.findByIdAndIsDeleted(fundIncomeId, false)
        .orElseThrow(() -> new EntityNotFoundException("Funding not found"));

    fundIncome.setDeleted(true);
    fundIncome.setDeletedBy(securityUtil.getLoggedInUser());
    fundIncome.setDeletedDate(LocalDateTime.now());

    fundIncomeRepository.save(fundIncome);

    return Map.of("message", "Funding deleted successfully");
  }

  public Map<String, String> refund(UUID fundIncomeId) {
    var fundIncome = fundIncomeRepository.findByIdAndIsDeleted(fundIncomeId, false)
        .orElseThrow(() -> new EntityNotFoundException("Funding not found"));

    fundIncome.setRefunded(true);
    fundIncome.setRefundProcessedBy(securityUtil.getLoggedInUser());
    fundIncome.setRefundDate(LocalDateTime.now());

    fundIncomeRepository.save(fundIncome);

    return Map.of("message", "Refund successfull");
  }

  public FundIncomeResponse.Detail getDetail(UUID fundIncomeId) {
    var fundIncome = fundIncomeRepository.findByIdAndIsDeleted(fundIncomeId, false)
        .orElseThrow(() -> new EntityNotFoundException("Fund not found"));

    return new FundIncomeResponse.Detail(
        fundIncome.getId(),
        fundIncome.getFundSource().isDeleted() == false ? List.of(
            Map.of("id", fundIncome.getFundSource().getId().toString()),
            Map.of("name", fundIncome.getFundSource().getName()),
            Map.of("phoneNumber", fundIncome.getFundSource().getPhoneNumber()),
            Map.of("email", fundIncome.getFundSource().getEmail()))
            : null,
        fundIncome.getAmount(),
        fundIncome.getCurrency().getCode(),
        fundIncome.getRemark(),
        fundIncome.getRecievedDate(),
        fundIncome.isRefunded(),
        List.of(
            Map.of("id", fundIncome.getRefundProcessedBy().getId().toString()),
            Map.of("username", fundIncome.getRefundProcessedBy().getUsername())),
        fundIncome.getRefundDate(),
        fundIncome.getCreatedDate(),
        List.of(
            Map.of("id", fundIncome.getCreatedBy().getId().toString()),
            Map.of("username", fundIncome.getCreatedBy().getUsername())));
  }

  public FundIncomeResponse.FundIncomes getFundIncomes(Pageable pageable) {
    var page = fundIncomeRepository.findAllByIsDeletedAndIsRefunded(false, false, pageable);

    var funds = page.map(
        f -> new FundIncomeResponse.FundIncome(
            f.getId(),
            f.getFundSource().getName(),
            f.getAmount(),
            f.getCurrency().getCode(),
            f.getRemark(),
            f.getRecievedDate()));

    return new FundIncomeResponse.FundIncomes(
        funds.getContent(),
        funds.getTotalElements(),
        funds.getTotalPages());
  }

  public BigDecimal totalCollectedFunds() {
    var incomes = fundIncomeRepository.findAllByIsDeletedAndIsRefunded(false, false);
    var total = BigDecimal.ZERO;

    for (var income : incomes) {
      total = total.add(income.getAmount());
    }

    return total;
  }

  public BigDecimal totalAvailableFunds() {
    return budgetUtil.calculateAvailableFund();
  }
}
