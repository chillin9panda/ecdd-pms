package dev.chillin9panda.ecdd_pms.service;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import dev.chillin9panda.ecdd_pms.exception.DuplicateEntryException;
import dev.chillin9panda.ecdd_pms.model.FundSource;
import dev.chillin9panda.ecdd_pms.repository.FundSourceRepository;
import dev.chillin9panda.ecdd_pms.request.FundSourceRequest;
import dev.chillin9panda.ecdd_pms.response.FundSourceResponse;
import dev.chillin9panda.ecdd_pms.security.SecurityUtil;
import jakarta.persistence.EntityNotFoundException;

/**
 * FundSourceService
 */
@Service
public class FundSourceService {
  private final FundSourceRepository fundSourceRepository;
  private final SecurityUtil securityUtil;

  public FundSourceService(
      FundSourceRepository fundSourceRepository,
      SecurityUtil securityUtil) {
    this.fundSourceRepository = fundSourceRepository;
    this.securityUtil = securityUtil;
  }

  public Map<String, String> addSource(FundSourceRequest.Create request) {
    if (fundSourceRepository.existsByNameAndPhoneNumber(request.name(), request.phoneNumber())) {
      throw new DuplicateEntryException("Source already exists");
    }

    fundSourceRepository.save(new FundSource(
        request.name(),
        request.description(),
        request.description(),
        request.email(),
        securityUtil.getLoggedInUser()));

    return Map.of("message", "Fund source recorded.");
  }

  public Map<String, String> deleteSource(UUID fundSourceId) {
    var fundSource = fundSourceRepository.findByIdAndIsDeleted(fundSourceId, false)
        .orElseThrow(() -> new EntityNotFoundException("Fund source not found"));

    fundSource.setDeletedBy(securityUtil.getLoggedInUser());
    fundSource.setDeleted(true);
    fundSource.setDeletedDate(LocalDateTime.now());

    fundSourceRepository.save(fundSource);

    return Map.of("message", "Fund source deleted.");
  }

  public Map<String, String> updateSource(FundSourceRequest.Update request) {
    var fundSource = fundSourceRepository.findByIdAndIsDeleted(request.id(), false)
        .orElseThrow(() -> new EntityNotFoundException("Fund source not found"));

    fundSource.setName(request.name());
    fundSource.setName(request.description());
    fundSource.setEmail(request.email());
    fundSource.setPhoneNumber(request.phoneNumber());

    fundSourceRepository.save(fundSource);

    return Map.of("message", "Fund source updated.");
  }

  public FundSourceResponse.Sources getFundSources(Pageable pageable) {
    var page = fundSourceRepository.findAllByIsDeleted(false, pageable);

    var sources = page.map(
        s -> new FundSourceResponse.Source(
            s.getId(),
            s.getName(),
            s.getDescription(),
            s.getPhoneNumber(),
            s.getEmail(),
            s.getCreatedDate()));

    return new FundSourceResponse.Sources(
        sources.getContent(),
        sources.getTotalElements(),
        sources.getTotalPages());
  }

  public FundSourceResponse.SourcesMinimal getFundSources() {
    var sources = fundSourceRepository.findAllByIsDeleted(false);

    return new FundSourceResponse.SourcesMinimal(
        sources.stream()
            .map(s -> new FundSourceResponse.SourceMinimal(
                s.getId(),
                s.getName(),
                s.getPhoneNumber()))
            .toList());
  }

}
