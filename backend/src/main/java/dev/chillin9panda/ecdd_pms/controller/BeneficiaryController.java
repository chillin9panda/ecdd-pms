package dev.chillin9panda.ecdd_pms.controller;

import java.util.Map;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import dev.chillin9panda.ecdd_pms.request.BeneficiaryRequest;
import dev.chillin9panda.ecdd_pms.response.BeneficiaryResponse;
import dev.chillin9panda.ecdd_pms.service.BeneficiaryService;

/**
 * BeneficiaryController
 */
@RestController
@RequestMapping("/api/beneficiary")
public class BeneficiaryController {
  private final BeneficiaryService beneficiaryService;

  public BeneficiaryController(BeneficiaryService beneficiaryService) {
    this.beneficiaryService = beneficiaryService;
  }

  @PostMapping("/create")
  public Map<String, String> createBeneficiary(@RequestBody BeneficiaryRequest.Create request) {
    return beneficiaryService.createBeneficiary(request);
  }

  @DeleteMapping("/delete/{beneficiaryId}")
  public Map<String, String> deleteEmployee(@PathVariable UUID beneficiaryId) {
    return beneficiaryService.deleteBeneficiary(beneficiaryId);
  }

  @GetMapping("/all")
  public BeneficiaryResponse.Beneficairies getBeneficiaries(
      @PageableDefault(page = 0, size = 25, sort = "createdDate") Pageable pageable) {
    return beneficiaryService.getBeneficiaries(pageable);
  }

  @GetMapping("detail/{beneficiaryId}")
  public BeneficiaryResponse.Detail getBeneficiaryById(@PathVariable UUID beneficiaryId) {
    return beneficiaryService.getBeneficiaryById(beneficiaryId);
  }

  @PutMapping("/update")
  public Map<String, String> updateBeneficiary(@RequestBody BeneficiaryRequest.Update request) {
    return beneficiaryService.updateBeneficiary(request);
  }

  @GetMapping("/total-count")
  public long getTotalBeneficiaryCount() {
    return beneficiaryService.getTotalBeneficiaryCount();
  }

  @GetMapping("/count/{status}")
  public long getTotalBeneficiaryCount(@PathVariable boolean status) {
    return beneficiaryService.getBeneficiaryCountByIsDeleted(status);
  }
}
