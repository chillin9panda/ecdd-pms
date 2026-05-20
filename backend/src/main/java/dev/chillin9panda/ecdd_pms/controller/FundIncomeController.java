package dev.chillin9panda.ecdd_pms.controller;

import java.math.BigDecimal;
import java.util.Map;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import dev.chillin9panda.ecdd_pms.request.FundIncomeRequest;
import dev.chillin9panda.ecdd_pms.response.FundIncomeResponse;
import dev.chillin9panda.ecdd_pms.service.FundIncomeService;

/**
 * FundIncomeController
 */
@RestController
@RequestMapping("/api/FundIncome")
public class FundIncomeController {
  private final FundIncomeService fundIncomeService;

  public FundIncomeController(FundIncomeService fundIncomeService) {
    this.fundIncomeService = fundIncomeService;
  }

  @PostMapping("/create")
  public Map<String, String> addEntry(@RequestBody FundIncomeRequest.Create request) {
    return fundIncomeService.addEntry(request);
  }

  @DeleteMapping("/delete/{fundIncomeId}")
  public Map<String, String> deleteFund(@PathVariable UUID fundIncomeId) {
    return fundIncomeService.deleteFund(fundIncomeId);
  }

  @PostMapping("/refund/{fundIncomeId}")
  public Map<String, String> refund(@PathVariable UUID fundIncomeId) {
    return fundIncomeService.refund(fundIncomeId);
  }

  @GetMapping("/detail/{fundIncomeId}")
  public FundIncomeResponse.Detail getDetail(@PathVariable UUID fundIncomeId) {
    return fundIncomeService.getDetail(fundIncomeId);
  }

  @GetMapping("/list")
  public FundIncomeResponse.FundIncomes getFundIncomes(
      @PageableDefault(page = 0, size = 25, sort = "createdDate") Pageable pageable) {
    return fundIncomeService.getFundIncomes(pageable);
  }

  @GetMapping("/total")
  public BigDecimal totalCollectedFunds() {
    return fundIncomeService.totalCollectedFunds();
  }

  @GetMapping("/available")
  public BigDecimal totalAvailableFunds() {
    return fundIncomeService.totalAvailableFunds();
  }

}
