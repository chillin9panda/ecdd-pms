package dev.chillin9panda.ecdd_pms.service;

import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import dev.chillin9panda.ecdd_pms.exception.DuplicateEntryException;
import dev.chillin9panda.ecdd_pms.model.Currency;
import dev.chillin9panda.ecdd_pms.repository.CurrencyRepository;
import dev.chillin9panda.ecdd_pms.request.CurrencyRequest;
import dev.chillin9panda.ecdd_pms.response.CurrencyResponse;
import dev.chillin9panda.ecdd_pms.util.SecurityUtil;
import jakarta.persistence.EntityNotFoundException;

/**
 * CurrencyService
 */
@Service
public class CurrencyService {
  private final CurrencyRepository currencyRepository;
  private final SecurityUtil securityUtil;

  public CurrencyService(
      CurrencyRepository currencyRepository,
      SecurityUtil securityUtil) {
    this.currencyRepository = currencyRepository;
    this.securityUtil = securityUtil;
  }

  public Map<String, String> createCurrency(CurrencyRequest.Create request) {
    if (currencyRepository.existsByNameOrCode(request.name(), request.code())) {
      throw new DuplicateEntryException("Currency already exists");
    }

    currencyRepository.save(new Currency(
        request.name(),
        request.code(),
        request.symbol(),
        request.country(),
        securityUtil.getLoggedInUser()));

    return Map.of("message", "Currency added successfully");
  }

  public Map<String, String> removeCurrency(UUID currencyId) {
    var currency = currencyRepository.findById(currencyId)
        .orElseThrow(() -> new EntityNotFoundException("Currency not found."));

    if (!currency.isActive()) {
      throw new IllegalStateException("Currency already inactive");
    }

    currency.setActive(false);
    currencyRepository.save(currency);

    return Map.of("message", "Currency deactivation successfully");
  }

  public Map<String, String> restoreCurrency(UUID currencyId) {
    var currency = currencyRepository.findById(currencyId)
        .orElseThrow(() -> new EntityNotFoundException("Currency not found."));

    if (currency.isActive()) {
      throw new IllegalStateException("Currency already active");
    }

    currency.setActive(true);
    currencyRepository.save(currency);

    return Map.of("message", "Currency activation successfully");
  }

  public Map<String, String> updateCurrency(CurrencyRequest.Update request) {
    var currency = currencyRepository.findById(request.id())
        .orElseThrow(() -> new EntityNotFoundException("Currency not found"));

    currency.setName(request.name());
    currency.setCode(request.code());
    currency.setCountry(request.country());
    currency.setSymbol(request.symbol());

    currencyRepository.save(currency);

    return Map.of("message", "Currency updated successfully");
  }

  public CurrencyResponse.Currencies getCurrencies(Pageable pageable) {
    var page = currencyRepository.findAll(pageable);

    var currencies = page.map(
        c -> new CurrencyResponse.Currency(
            c.getName(),
            c.getCode(),
            c.getCountry(),
            c.getSymbol(),
            c.isActive(),
            List.of(
                Map.of("id", c.getCreatedBy().getId().toString()),
                Map.of("username", c.getCreatedBy().getUsername())),
            c.getCreatedDate()));

    return new CurrencyResponse.Currencies(
        currencies.getContent(),
        currencies.getTotalElements(),
        currencies.getTotalPages());
  }

  public CurrencyResponse.CurrenciesMinimal getCurrencies() {
    var currencies = currencyRepository.findAll();

    return new CurrencyResponse.CurrenciesMinimal(
        currencies.stream()
            .map(c -> new CurrencyResponse.CurrencyMinimal(
                c.getId(),
                c.getName(),
                c.getCode(),
                c.getSymbol()))
            .toList());
  }

}
