package dev.chillin9panda.ecdd_pms.controller;

import java.util.Map;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import dev.chillin9panda.ecdd_pms.request.CurrencyRequest;
import dev.chillin9panda.ecdd_pms.response.CurrencyResponse;
import dev.chillin9panda.ecdd_pms.service.CurrencyService;

/**
 * CurrencyController
 */
@RestController
@RequestMapping("/api/currency")
public class CurrencyController {
  private final CurrencyService currencyService;

  public CurrencyController(CurrencyService currencyService) {
    this.currencyService = currencyService;
  }

  @PostMapping("/create")
  public Map<String, String> createCurrency(@RequestBody CurrencyRequest.Create request) {
    return currencyService.createCurrency(request);
  }

  @PostMapping("/remove/{currencyId}")
  public Map<String, String> removeCurrency(@PathVariable UUID currencyId) {
    return currencyService.removeCurrency(currencyId);
  }

  @PostMapping("/restore/{currencyId}")
  public Map<String, String> restoreCurrency(@PathVariable UUID currencyId) {
    return currencyService.restoreCurrency(currencyId);
  }

  @PutMapping("/update")
  public Map<String, String> updateCurrency(@RequestBody CurrencyRequest.Update request) {
    return currencyService.updateCurrency(request);
  }

  @GetMapping("/all")
  public CurrencyResponse.Currencies getCurrencies(
      @PageableDefault(page = 0, size = 25, sort = "createdDate") Pageable pageable) {
    return currencyService.getCurrencies(pageable);
  }

  @GetMapping("/minimal")
  public CurrencyResponse.CurrenciesMinimal getCurrencies() {
    return currencyService.getCurrencies();
  }
}
