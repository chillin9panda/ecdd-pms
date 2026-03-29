package dev.chillin9panda.ecdd_pms.service;

import org.springframework.stereotype.Service;

import dev.chillin9panda.ecdd_pms.repository.BeneficiaryRepository;
import dev.chillin9panda.ecdd_pms.security.SecurityUtil;

/**
 * BeneficiaryService
 */
@Service
public class BeneficiaryService {
  private final BeneficiaryRepository beneficiaryRepository;
  private final SecurityUtil securityUtil;

  public BeneficiaryService(
      BeneficiaryRepository beneficiaryRepository,
      SecurityUtil securityUtil) {
    this.beneficiaryRepository = beneficiaryRepository;
    this.securityUtil = securityUtil;
  }
}
